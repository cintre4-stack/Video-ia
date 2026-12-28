"""Synthesizes the playful pizzicato bed for "En este pueblo" -> public/sfx/pueblo-music.wav"""
import wave
import numpy as np

SR, BPM = 32000, 112
beat = 60 / BPM
bars = 32
out = np.zeros(int(SR * beat * 4 * bars) + SR)


def pluck(t0, midi, gain, decay):
    n = int(SR * 0.6)
    t = np.arange(n) / SR
    f = 440 * 2 ** ((midi - 69) / 12)
    tone = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * decay * k) / k for k in (1, 2, 3))
    i = int(t0 * SR)
    out[i:i + n] += tone * gain * np.minimum(1, t / 0.004)


chords = [(45, (57, 60, 64)), (41, (57, 60, 65)), (48, (55, 60, 64)), (40, (56, 59, 64))]
melody = [76, None, 72, 74, None, 71, 72, None]
for b in range(bars):
    root, ch = chords[b % 4]
    t = b * 4 * beat
    for k in (0, 2):
        pluck(t + k * beat, root + (7 if k else 0), 0.5, 6)
    for k in (1, 3):
        for n in ch:
            pluck(t + k * beat, n, 0.16, 12)
    if b % 8 >= 4:
        for k, m in enumerate(melody):
            if m:
                pluck(t + k * beat / 2, m if (b % 4) != 3 else m - 1, 0.14, 9)
out = out / np.abs(out).max() * 0.8
with wave.open("public/sfx/pueblo-music.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
print(len(out) / SR, "s")
