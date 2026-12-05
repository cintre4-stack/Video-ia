"""Cut ONE long narration file into the per-line clips the reels use, and time the captions.

    python3 scripts/cut-voiceover-captions.py <audio.mp3> guiones/reel-pisos.json \
        guiones/reel-pisos-dan-cortes.json public/voiceover/pisos src/ReelPisos/voiceover.generated.ts

- guion JSON: "lines": [[id, "chunk | chunk | ..."], ...] (same as voiceover-piper-captions.py)
- cuts JSON: "cuts": seconds where one line ends and the next starts (N lines -> N-1 cuts)
Each clip is trimmed of leading/trailing silence. Caption chunks are spread over the
clip by character count and snapped to the real pauses of the voice.
"""

import json
import math
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

FPS = 30
SR = 44100
HOP = 441  # 10 ms
THRESH_DB = -40.0
PAUSE_MIN = 0.12


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def write_wav(path: Path, x: np.ndarray) -> None:
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def active_frames(x: np.ndarray) -> np.ndarray:
    n = len(x) // HOP
    rms = np.sqrt(np.mean(x[: n * HOP].reshape(n, HOP) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(rms) > THRESH_DB


def inner_pauses(act: np.ndarray) -> list[tuple[float, float]]:
    out, start = [], None
    for i, a in enumerate(act):
        if not a and start is None:
            start = i
        if a and start is not None:
            if (i - start) * HOP / SR >= PAUSE_MIN:
                out.append((start * HOP / SR, i * HOP / SR))
            start = None
    return out


def align(chunks: list[str], total: float, pauses: list[tuple[float, float]]) -> list[float]:
    """Boundaries (seconds) of each chunk: len(chunks)+1 values from 0 to total."""
    w = [max(1, len(re.sub(r"[^\wáéíóúñü]", "", c))) for c in chunks]
    cum = np.cumsum([0] + w) / sum(w)
    cand = [i + 1 for i, c in enumerate(chunks[:-1]) if re.search(r"[.,;:!?…]$", c)]
    anchors: dict[int, float] = {}
    last_idx = 0
    for a, b in pauses:
        f = ((a + b) / 2) / total
        best = min((k for k in cand if k > last_idx and k not in anchors), key=lambda k: abs(cum[k] - f), default=None)
        if best is not None and abs(cum[best] - f) < 0.2:
            anchors[best] = (a + b) / 2
            last_idx = best
    pts = {0: 0.0, len(chunks): total, **anchors}
    keys = sorted(pts)
    bounds = [0.0] * (len(chunks) + 1)
    for k0, k1 in zip(keys, keys[1:]):
        span = cum[k1] - cum[k0]
        for k in range(k0, k1 + 1):
            bounds[k] = pts[k0] + (pts[k1] - pts[k0]) * (cum[k] - cum[k0]) / span
    return bounds


def main() -> None:
    audio, guion, cuts_json, out_dir, ts_path = sys.argv[1:6]
    lines = json.loads(Path(guion).read_text())["lines"]
    cuts = json.loads(Path(cuts_json).read_text())["cuts"]
    assert len(cuts) == len(lines) - 1, f"{len(lines)} lines need {len(lines) - 1} cuts"
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    frames: dict[str, int] = {}
    captions: dict[str, list[dict]] = {}
    with tempfile.TemporaryDirectory() as tmp_name:
        tmp = Path(tmp_name)
        full = tmp / "full.wav"
        # One loudness pass over the whole take keeps every line at the same level.
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", audio, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                        "-ar", str(SR), "-ac", "1", str(full)], check=True)
        x = read_wav(full)
        edges = [0.0, *cuts, len(x) / SR]
        for (line_id, raw), a, b in zip(lines, edges, edges[1:]):
            seg = x[int(a * SR): int(b * SR)]
            act = active_frames(seg)
            idx = np.flatnonzero(act)
            s = max(0, int(idx[0] * HOP - 0.03 * SR))
            e = min(len(seg), int((idx[-1] + 1) * HOP + 0.06 * SR))
            seg = seg[s:e].copy()
            fade = int(0.01 * SR)
            seg[:fade] *= np.linspace(0, 1, fade)
            seg[-fade:] *= np.linspace(1, 0, fade)
            wav = tmp / f"{line_id}.wav"
            write_wav(wav, seg)
            mp3 = out / f"{line_id}.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-b:a", "192k", str(mp3)], check=True)
            total = len(seg) / SR
            frames[line_id] = math.ceil(total * FPS)
            pauses = inner_pauses(active_frames(seg))
            chunks = [c.strip() for c in raw.split("|") if c.strip()]
            bounds = align(chunks, total, pauses)
            captions[line_id] = [
                {"text": c, "from": round(bounds[i] * FPS), "to": round(bounds[i + 1] * FPS)} for i, c in enumerate(chunks)
            ]
            print(f"{line_id:4} {total:5.2f}s pausas={len(pauses)}  " + " | ".join(f"{c['text']}@{c['from']}" for c in captions[line_id]))
    Path(ts_path).write_text(
        f"// Generated by scripts/cut-voiceover-captions.py from {audio} — do not edit by hand.\n"
        f"export const VOICE_FRAMES = {json.dumps(frames, indent=2)} as const;\n\n"
        f"export const VOICE_CAPTIONS: Record<keyof typeof VOICE_FRAMES, {{ text: string; from: number; to: number }}[]> = "
        f"{json.dumps(captions, indent=2, ensure_ascii=False)};\n"
    )
    print(f"Wrote {ts_path}")


if __name__ == "__main__":
    main()
