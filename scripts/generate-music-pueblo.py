# Synthesizes the soft music-box loop and the chime/pop effects of the Pueblo reel.
#   python3 scripts/generate-music-pueblo.py public/sfx   (then: ffmpeg -i public/sfx/music-pueblo.wav public/sfx/music-pueblo.mp3)
import numpy as np, wave, sys
SR=44100
def save(path, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.85
    d = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    if d.ndim == 1: d = np.stack([d, d], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
def f(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(m, dur, amp=1.0, bright=1.0):
    t = np.arange(int(SR * dur)) / SR
    fr = f(m)
    x = np.sin(2*np.pi*fr*t) + 0.35*bright*np.sin(2*np.pi*2*fr*t)*np.exp(-t*6) + 0.12*bright*np.sin(2*np.pi*3*fr*t)*np.exp(-t*9)
    env = np.exp(-t * 3.2) * np.minimum(1, t / 0.004)
    return x * env * amp
out_dir = sys.argv[1]
# --- music: gentle music-box / ukulele-ish loop, 92 bpm, C G Am F ---
bpm = 92; beat = 60 / bpm; total = 48.0
mix = np.zeros(int(SR * (total + 3)))
def add(sig, at):
    i = int(at * SR); n = min(len(sig), len(mix) - i)
    if n > 0: mix[i:i+n] += sig[:n]
chords = [[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]]
bass = [36, 43, 45, 41]
melody = [76,74,72,74, 74,71,67,71, 72,72,76,79, 77,76,74,72]
t = 0.0; bar = 0
while t < total:
    c = chords[bar % 4]
    add(pluck(bass[bar % 4], 2.0, 0.55, 0.3), t)
    pat = [0,1,2,3,2,1,2,3]
    for k, p in enumerate(pat):
        add(pluck(c[p], 1.2, 0.32), t + k * beat / 2)
    if bar >= 2:
        for k in range(4):
            note = melody[(bar % 4) * 4 + k]
            if (bar + k) % 3 != 2:
                add(pluck(note + 12, 1.0, 0.22, 1.4), t + k * beat)
    t += 4 * beat; bar += 1
# soft fade in/out
n = len(mix); env = np.ones(n)
fi = int(SR * 1.5); env[:fi] = np.linspace(0, 1, fi)
fo = int(SR * 4); env[int(SR*total)-fo:int(SR*total)] = np.linspace(1, 0, fo); env[int(SR*total):] = 0
mix *= env
# tiny stereo widening via delay
L = mix; R = np.concatenate([np.zeros(300), mix[:-300]])
save(f"{out_dir}/music-pueblo.wav", np.stack([L, R], 1)[: int(SR * total)])
# --- chime: rising sparkle for a counter going up ---
ch = np.zeros(int(SR * 1.6))
for k, m in enumerate([84, 88, 91, 96]):
    s = pluck(m, 1.2, 0.8 - k * 0.1, 1.6); i = int(k * 0.06 * SR); ch[i:i+len(s)] += s[:len(ch)-i]
save(f"{out_dir}/chime.wav", ch)
# --- pop: short bubbly pop for counters appearing ---
tt = np.arange(int(SR * 0.18)) / SR
pop = np.sin(2*np.pi*(380 + 900*np.exp(-tt*30))*tt) * np.exp(-tt*28)
save(f"{out_dir}/pop.wav", pop)
