"""Synthesizes a royalty-free background loop for the long-form video (no samples).

    python3 scripts/make-music.py

Writes public/music/tension-loop.wav: 8 bars at 92 BPM in D minor, with kick,
snare, hi-hats, a sub bass and a soft pad. It loops seamlessly.
"""

from pathlib import Path
import wave

import numpy as np

SR = 44100
BPM = 92
BEAT = 60 / BPM
BARS = 8
N = int(SR * BEAT * 4 * BARS)
rng = np.random.default_rng(7)
out = np.zeros(N)


def note(midi: float) -> float:
    return 440 * 2 ** ((midi - 69) / 12)


def place(sig: np.ndarray, t: float, gain: float = 1.0) -> None:
    i = int(t * SR) % N
    end = min(N, i + len(sig))
    out[i:end] += sig[: end - i] * gain
    if i + len(sig) > N:  # wrap the tail around so the loop is seamless
        out[: i + len(sig) - N] += sig[end - i :] * gain


def kick() -> np.ndarray:
    t = np.arange(int(0.45 * SR)) / SR
    freq = 45 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 7)


def snare() -> np.ndarray:
    t = np.arange(int(0.3 * SR)) / SR
    noise = rng.standard_normal(len(t))
    noise = np.convolve(noise, [1, -0.6], "same")
    return (0.7 * noise * np.exp(-t * 18) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25)) * 0.6


def hat() -> np.ndarray:
    t = np.arange(int(0.06 * SR)) / SR
    noise = np.diff(rng.standard_normal(len(t) + 1))
    return noise * np.exp(-t * 70) * 0.18


def bass(midi: int, dur: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    f = note(midi)
    sig = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    env = np.minimum(1, t * 60) * np.exp(-t * 1.2)
    return sig * env * 0.55


def pad(midis: list[int], dur: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    sig = sum(
        np.sin(2 * np.pi * note(m) * t + 0.3 * np.sin(2 * np.pi * 0.25 * t)) for m in midis
    ) / len(midis)
    env = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
    return sig * env * 0.16


# Dm - Bb - Gm - A, two bars each.
CHORDS = [([50, 53, 57, 62], 38), ([46, 50, 53, 58], 34), ([43, 50, 55, 58], 31), ([45, 49, 52, 57], 33)]
bar = BEAT * 4
for b in range(BARS):
    t0 = b * bar
    chord, root = CHORDS[(b // 2) % 4]
    if b % 2 == 0:
        place(pad(chord, bar * 2), t0)
    for step in range(16):
        t = t0 + step * BEAT / 4
        if step in (0, 6, 10) or (b % 2 == 1 and step == 14):
            place(kick(), t, 0.9)
        if step in (4, 12):
            place(snare(), t, 0.8)
        if step % 2 == 0 or (b % 4 == 3 and step > 11):
            place(hat(), t, 1.0 if step % 4 == 2 else 0.6)
        if step in (0, 6, 10):
            place(bass(root, BEAT * 1.4), t)

out = np.tanh(out * 1.4)
out = out / np.max(np.abs(out)) * 0.8
stereo = np.stack([out, np.roll(out, 90)], axis=1)
Path("public/music").mkdir(parents=True, exist_ok=True)
with wave.open("public/music/tension-loop.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype(np.int16).tobytes())
print(f"Wrote public/music/tension-loop.wav ({N / SR:.1f}s)")
