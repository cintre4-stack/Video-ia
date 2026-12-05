"""Alinea un guion de N frases con UNA narración ya generada (ElevenLabs u otra).

    python3 alinear-audio.py narracion.mp3 guion.json

guion.json = {"lines": [[id, texto], ...]} (el mismo formato de guiones/*.json).
Detecta las pausas con ffmpeg, elige con programación dinámica en qué pausas cortar
(minimiza el error entre letras por frase y duración de voz) e imprime el bloque
LINE_TIMES listo para pegar en timeline.ts, con el error de ajuste por frase.
Si una frase se ajusta mal (>40 % de desvío), el usuario probablemente cambió el texto:
pedir el texto exacto antes de entregar.
"""
import itertools, json, re, subprocess, sys


def segments(audio, noise="-35dB", dur=0.3):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", audio, "-af", f"silencedetect=noise={noise}:d={dur}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio]).decode())
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    segs, cur = [], 0.0
    for s, e in zip(starts, ends):
        if s > cur:
            segs.append((cur, s))
        cur = e
    if cur < total - 0.05:
        segs.append((cur, total))
    return segs, total


def main():
    audio, guion = sys.argv[1:3]
    lines = json.load(open(guion))["lines"]
    letters = [len(re.sub(r"[^A-Za-zÁÉÍÓÚáéíóúñÑüÜ]", "", t)) for _, t in lines]
    segs, total = segments(audio)
    n, m = len(segs), len(lines)
    if n < m:
        sys.exit(f"Solo {n} tramos de voz para {m} frases: baja la duración mínima de pausa (dur) o revisa el audio.")
    best = None
    for cuts in itertools.combinations(range(1, n), m - 1):
        idx = [0, *cuts, n]
        durs = [sum(e - s for s, e in segs[idx[i]:idx[i + 1]]) for i in range(m)]
        rate = sum(c * d for c, d in zip(letters, durs)) / sum(d * d for d in durs)
        err = sum((c - rate * d) ** 2 for c, d in zip(letters, durs))
        if best is None or err < best[0]:
            best = (err, idx, durs, rate)
    _, idx, durs, rate = best
    print(f"export const NARRATION_SECONDS = {total:.3f};\nexport const LINE_TIMES = {{")
    for i, (lid, text) in enumerate(lines):
        s, e = segs[idx[i]][0], segs[idx[i + 1] - 1][1]
        dev = (durs[i] - letters[i] / rate) / (letters[i] / rate) * 100
        flag = "   // REVISAR: no cuadra con el texto" if abs(dev) > 40 else ""
        print(f"  {lid}: [{s:.3f}, {e:.3f}],  // desvío {dev:+.0f} %{flag}")
    print("} as const;")


main()
