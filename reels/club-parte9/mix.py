"""Music bed + SFX + voice for "Mi nuevo club — Parte 9".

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


def fr(k, f):
    return L[k][0] + (L[k][1] - L[k][0]) * f


cuts = [L[f"s{i:02d}"][0] - 0.12 for i in range(2, 11)]   # fiesta baile stop cobras cansados decide nuevo primera cta
STOP = cuts[2]
nbeats = int(TOTAL / beat) + 2
for b in range(nbeats):
    t = b * beat
    party = cuts[0] - 0.3 <= t < STOP
    if STOP <= t < cuts[5]:
        continue                                            # the music stops when the coach remembers
    bar = (b // 4) % 4
    root, chord = prog[bar]
    g = 1.0 if party or t < cuts[0] else 0.6
    add(music, kick, t, 0.55 * g)
    if b % 2 == 1:
        add(music, clap, t, (0.3 if party else 0.18) * g)
    add(music, hat, t + beat / 2, 0.22 * g)
    if party:
        add(music, hat, t + beat / 4, 0.12)
        add(music, hat, t + 3 * beat / 4, 0.12)
    add(music, tone(midi(root - 12) * 1, beat * 0.9, "bass"), t, 0.22 * g)
    for k, n in enumerate(chord):  # arpeggio on 8ths
        add(music, tone(midi(n + 12), beat * 0.5), t + (k % 2) * beat / 2, (0.09 if party else 0.06) * g)
# tense low drone while the coach thinks about the final
tt2 = np.arange(int((cuts[5] - STOP) * SR)) / SR
drone = (np.sin(2 * np.pi * 55 * tt2) * 0.5 + np.sin(2 * np.pi * 82.4 * tt2) * 0.3) * np.minimum(1, tt2 / 0.6)
add(music, drone.astype(np.float32), STOP + 0.4, 0.18)
music *= 0.85

# ---------------- sfx
fx = np.zeros(N, np.float32)
S = {n: load(SFX / f"{n}.wav") for n in ["whoosh", "ding", "boom", "roar", "kick", "whistle", "crowd", "groan",
                                         "heartbeat", "whistle-final"]}
# record scratch: a noisy pitch sweep up then down
ts = np.arange(int(0.45 * SR)) / SR
f = 300 + 1400 * np.sin(np.pi * ts / 0.45)
scratch = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + rng.standard_normal(len(ts)) * 0.5) * np.exp(-ts * 3)
# snore: low filtered noise swelling in and out
tn = np.arange(int(1.4 * SR)) / SR
nz = np.convolve(rng.standard_normal(len(tn)), np.ones(60) / 60, "same") * 6
snore = (nz * np.sin(2 * np.pi * 38 * tn) * np.sin(np.pi * tn / 1.4) ** 2).astype(np.float32)
for c in cuts:
    add(fx, S["whoosh"], c - 0.12, 0.45)
add(fx, S["roar"], 0.0, 0.5)
add(fx, S["ding"], 1.1, 0.8)                                        # 2.200
crowd = S["crowd"]
reps = int(np.ceil(TOTAL / (len(crowd) / SR))) + 1
bed = np.tile(crowd, reps)[: int(TOTAL * SR)].copy()
i0, i1 = int(STOP * SR), int(cuts[5] * SR)
bed[i0:i1] *= 0.15                                                  # silence after the scratch
add(fx, bed, 0.0, 0.4)
for i in range(10):
    add(fx, S["boom"], cuts[0] + 0.2 + i * 0.42, 0.3)               # fireworks
add(fx, S["roar"], cuts[0] + 0.1, 0.7)
add(fx, S["roar"], cuts[1] + 0.8, 0.5)
add(fx, scratch.astype(np.float32), STOP - 0.05, 0.7)               # the music stops
add(fx, S["heartbeat"], STOP + 1.0, 0.6)
add(fx, S["boom"], cuts[3] + 0.5, 0.7)                              # VS FC Cobras
add(fx, S["heartbeat"], cuts[3] + 1.0, 0.5)
for i in range(2):
    add(fx, snore, cuts[4] + 0.2 + i * 1.3, 0.6)                    # the tired XI
add(fx, S["groan"], cuts[4] + 1.2, 0.4)
add(fx, S["whistle"], cuts[5] + 0.3, 0.45)                          # the decision
for i in range(11):
    add(fx, S["ding"], cuts[6] + 0.1 + i * 0.065, 0.18)             # the 11 "?" pop in
add(fx, S["boom"], cuts[7] + 0.1, 0.6)
add(fx, S["roar"], fr("s09", 0.5), 0.8)                             # PRIMERA
for i in range(4):
    add(fx, S["boom"], cuts[7] + 0.6 + i * 0.5, 0.25)
add(fx, S["ding"], cuts[8] + 0.3, 0.6)                              # COMENTA YA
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
