"""Offline voiceover with Piper TTS plus word-chunk timings for pop captions.

    python3 scripts/voiceover-piper-captions.py <model.onnx> guiones/reel-pueblo-numero.json \
        public/voiceover/pueblo src/ReelPueblo/voiceover.generated.ts

Same JSON as scripts/voiceover-piper.py, but each line is split into caption
chunks with "|". Piper gives no word timestamps, so every chunk is also
synthesized on its own and the chunk boundaries are spread over the full line
in proportion to those solo durations. Pauses are snapped to the real silences
of the line when the counts line up.
See scripts/generate-voiceover-piper.py for how to install Piper and the voice.
"""

import json
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

FPS = 30
TRIM = (
    "silenceremove=start_periods=1:start_threshold=-45dB,"
    "areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
)
FILTER = (
    "aresample=44100,highpass=f=90,"
    "equalizer=f=3000:t=q:w=1.2:g=4,equalizer=f=250:t=q:w=1:g=-2,"
    "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,"
    "loudnorm=I=-16:TP=-1.5:LRA=7," + TRIM
)


def piper(model: str, text: str, wav: Path, scale: float) -> None:
    subprocess.run(
        [sys.executable, "-m", "piper", "-m", model, "-f", str(wav),
         "--length-scale", str(scale), "--sentence-silence", "0.15"],
        input=text.encode(), check=True, capture_output=True,
    )


def duration(path: Path) -> float:
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]).decode())


def trimmed_duration(wav: Path, tmp: Path) -> float:
    out = tmp / "trim.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", TRIM, str(out)], check=True)
    return duration(out)


def silences(path: Path) -> list[tuple[float, float]]:
    log = subprocess.run(
        ["ffmpeg", "-i", str(path), "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    return list(zip(starts, ends))


def main() -> None:
    model, guion, out_dir, ts_path = sys.argv[1:5]
    data = json.loads(Path(guion).read_text())
    speed = data.get("speed", {})
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    frames: dict[str, int] = {}
    captions: dict[str, list[dict]] = {}
    with tempfile.TemporaryDirectory() as tmp_name:
        tmp = Path(tmp_name)
        for line_id, raw in data["lines"]:
            chunks = [c.strip() for c in raw.split("|") if c.strip()]
            text = " ".join(chunks)
            scale = speed.get(line_id, data.get("default_speed", 0.95))
            wav = tmp / f"{line_id}.wav"
            piper(model, text, wav, scale)
            mp3 = out / f"{line_id}.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", FILTER,
                            "-ar", "44100", "-b:a", "160k", str(mp3)], check=True)
            total = duration(mp3)
            frames[line_id] = math.ceil(total * FPS)

            solo = []
            for i, chunk in enumerate(chunks):
                cw = tmp / f"{line_id}_{i}.wav"
                piper(model, chunk, cw, scale)
                solo.append(trimmed_duration(cw, tmp))
            # Pauses inside the line: the gaps after chunks that end in punctuation.
            gaps = [s for s in silences(mp3) if 0.05 < s[0] < total - 0.1]
            pause_after = [i for i, c in enumerate(chunks[:-1]) if re.search(r"[.,;:!?…]$", c)]
            bounds = [0.0]
            if len(gaps) == len(pause_after):
                # Spread each run of chunks between two real pauses.
                anchors = {i: g for i, g in zip(pause_after, gaps)}
                seg_start, seg_chunks = 0.0, []
                for i in range(len(chunks)):
                    seg_chunks.append(i)
                    if i in anchors or i == len(chunks) - 1:
                        seg_end = anchors[i][0] if i in anchors else total
                        weight = sum(solo[j] for j in seg_chunks)
                        t = seg_start
                        for j in seg_chunks:
                            t += (seg_end - seg_start) * solo[j] / weight
                            bounds.append(anchors[i][1] if (j == i and i in anchors) else t)
                        seg_start, seg_chunks = (anchors[i][1] if i in anchors else total), []
            else:
                weight = sum(solo)
                t = 0.0
                for d in solo:
                    t += total * d / weight
                    bounds.append(t)
            captions[line_id] = [
                {"text": c, "from": round(bounds[i] * FPS), "to": round(bounds[i + 1] * FPS)}
                for i, c in enumerate(chunks)
            ]
            print(f"{line_id:4} {total:5.2f}s gaps={len(gaps)}/{len(pause_after)}  {text}")
    Path(ts_path).write_text(
        f"// Generated by scripts/voiceover-piper-captions.py from {guion} — do not edit by hand.\n"
        f"export const VOICE_FRAMES = {json.dumps(frames, indent=2)} as const;\n\n"
        f"export const VOICE_CAPTIONS: Record<keyof typeof VOICE_FRAMES, {{ text: string; from: number; to: number }}[]> = "
        f"{json.dumps(captions, indent=2, ensure_ascii=False)};\n"
    )
    print(f"Wrote {ts_path}")


if __name__ == "__main__":
    main()
