"""Music bed + SFX + voice for "Mi nuevo club — Parte 8".

    python3 mix.py <voice dir with timeline.json + voice.wav> <sfx dir> <video.mp4> <out.mp4>
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np

VODIR, SFX, VIDEO, OUT = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3], sys.argv[4]
SR = 44100
TL = json.loads((VODIR / "timeline.json").read_text())
L, TOTAL = TL["tl"], TL["total"]
MK = TL.get("marks", {})
N = int(TOTAL * SR) + SR


def load(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, np.float32).copy()


def add(buf, clip, t, gain):
    i = int(t * SR)
    if i >= len(buf):
        return
    clip = clip[: len(buf) - i]
    buf[i:i + len(clip)] += clip * gain


# ---------------- music bed: 118 bpm, major, bouncy
rng = np.random.default_rng(3)
music = np.zeros(N, np.float32)
bpm = 118
beat = 60 / bpm
tt = np.arange(int(0.35 * SR)) / SR
kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)
hat = rng.standard_normal(int(0.05 * SR)) * np.exp(-np.arange(int(0.05 * SR)) / SR * 90)
hat = np.diff(hat, prepend=0)
clap = rng.standard_normal(int(0.18 * SR)) * np.exp(-np.arange(int(0.18 * SR)) / SR * 22)
prog = [(48, [60, 64, 67]), (55, [59, 62, 67]), (57, [60, 64, 69]), (53, [57, 60, 65])]  # C G Am F


def tone(f, dur, kind="pluck"):
    t = np.arange(int(dur * SR)) / SR
    w = np.sign(np.sin(2 * np.pi * f * t)) * 0.3 + np.sin(2 * np.pi * f * t) * 0.7
    env = np.exp(-t * (7 if kind == "pluck" else 2.5))
    return (w * env).astype(np.float32)


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


nbeats = int(TOTAL / beat) + 2
for b in range(nbeats):
    t = b * beat
    bar = (b // 4) % 4
    root, chord = prog[bar]
    add(music, kick, t, 0.55)
    if b % 2 == 1:
        add(music, clap, t, 0.18)
    add(music, hat, t + beat / 2, 0.22)
    add(music, tone(midi(root - 12) * 1, beat * 0.9, "bass"), t, 0.22)
    for k, n in enumerate(chord):  # arpeggio on 8ths
        add(music, tone(midi(n + 12), beat * 0.5), t + (k % 2) * beat / 2, 0.06)
def fr(k, f):
    return L[k][0] + (L[k][1] - L[k][0]) * f


cuts = [L[f"s{i:02d}"][0] - 0.12 for i in range(2, 19)]   # reveal lleno lineup g1 r1 g2 r2 g3 r34 crowd g45 r56 g6 win final fiesta subs
EVF = [("s05", 0.62, 1), ("s06", 0.62, 0), ("s07", 0.72, 1), ("s08", 0.45, 0), ("s09", 0.78, 1), ("s10", 0.45, 0),
       ("s10", 0.82, 0), ("s12", 0.28, 1), ("s12", 0.78, 1), ("s13", 0.32, 0), ("s13", 0.85, 0), ("s14", 0.78, 1),
       ("s15", 0.62, 1)]
EV = MK.get("ev") or [{"t": fr(l, f), "ours": o} for l, f, o in EVF]
WIN = EV[-1]["t"]
a, b = int(cuts[13] * SR), int(WIN * SR)
music[a:b] *= 0.45                                          # last minute
music *= 0.85

# ---------------- sfx
fx = np.zeros(N, np.float32)
S = {n: load(SFX / f"{n}.wav") for n in ["whoosh", "ding", "boom", "roar", "kick", "whistle", "crowd", "groan",
                                         "heartbeat", "whistle-final"]}
for c in cuts:
    add(fx, S["whoosh"], c - 0.12, 0.45)
add(fx, S["roar"], 0.0, 0.5)
add(fx, S["ding"], 0.7, 0.8)                                        # $14.000
for i in range(5):
    add(fx, S["boom"], cuts[0] + 0.3 + i * 0.35, 0.35)              # the stands rise
add(fx, S["roar"], cuts[0] + 1.6, 0.5)
crowd = S["crowd"]
reps = int(np.ceil((TOTAL - cuts[1]) / (len(crowd) / SR))) + 1
crowd_bed = np.tile(crowd, reps)[: int((TOTAL - cuts[1]) * SR)]
add(fx, crowd_bed, cuts[1], 0.42)                                   # full house from here on
add(fx, S["roar"], cuts[1] + 0.2, 0.6)
add(fx, S["whistle"], cuts[2] + 0.1, 0.5)
for e in EV:                                                        # every goal
    g = e["t"]
    add(fx, S["kick"], g - 0.45, 0.6)
    if e["ours"]:
        add(fx, S["roar"], g, 0.7)
        add(fx, S["ding"], g, 0.5)
    else:
        add(fx, S["boom"], g, 0.45)
        add(fx, S["groan"], g + 0.05, 0.35)
add(fx, S["whistle"], cuts[7] + 0.05, 0.4)                          # half time
add(fx, S["roar"], cuts[8] + 0.2, 0.8)                              # the chant
add(fx, S["roar"], cuts[8] + 1.4, 0.6)
add(fx, S["heartbeat"], cuts[12], 0.7)                              # last minute
add(fx, S["boom"], WIN, 0.8)
add(fx, S["roar"], WIN + 0.05, 1.0)
add(fx, S["whistle-final"], cuts[14] + 0.05, 0.5)
for i in range(6):
    add(fx, S["boom"], cuts[14] + 0.3 + i * 0.45, 0.3)              # fireworks
add(fx, S["roar"], cuts[14] + 0.2, 0.8)
for i in range(5):
    add(fx, S["boom"], cuts[15] + 0.2 + i * 0.5, 0.25)
add(fx, S["ding"], cuts[16] + 0.4, 0.6)                             # SUSCRIBIRSE
fx *= 0.55

voice = load(VODIR / "voice.wav")

tmp = Path(OUT).with_suffix("")
paths = {}
for name, arr in [("bed", music + fx), ("voice", voice)]:
    p = f"{tmp}_{name}.f32"
    np.asarray(arr, np.float32).tofile(p)
    paths[name] = p

subprocess.run([
    "ffmpeg", "-v", "error", "-y", "-i", VIDEO,
    "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", paths["bed"],
    "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", paths["voice"],
    "-filter_complex",
    "[2:a]asplit=2[v1][v2];"
    "[1:a][v1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[bed];"
    "[bed][v2]amix=inputs=2:normalize=0:weights=1 1.35,loudnorm=I=-14:TP=-1.5[a]",
    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-shortest", OUT,
], check=True)
for p in paths.values():
    Path(p).unlink()
print("wrote", OUT)
