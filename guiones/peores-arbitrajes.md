# Los 8 partidos peor arbitrados de la historia

Vídeo largo para YouTube, 1920×1080, 30 fps, unos 8 minutos. Composición
`Peores-Arbitrajes` en `src/PeoresArbitrajes/`.

## Estructura

| # | Partido | Árbitro | Jugada clave |
| --- | --- | --- | --- |
| Intro | — | — | Gancho, título y llamada a suscribirse |
| 8 | Croacia 2-2 Australia · Mundial 2006 | Graham Poll | Tres amarillas a Šimunić |
| 7 | Portugal 1-0 Holanda · Mundial 2006 | Valentin Ivanov | 16 amarillas y 4 rojas (la batalla de Núremberg) |
| 6 | Inglaterra 1-4 Alemania · Mundial 2010 | Jorge Larrionda | El gol fantasma de Lampard |
| 5 | Francia 1-1 Irlanda · repesca 2009 | Martin Hansson | La mano de Henry |
| 4 | Argentina 2-1 Inglaterra · México 86 | Ali Bin Nasser | La mano de Dios |
| 3 | Chelsea 1-1 Barcelona · Champions 2009 | Tom Henning Øvrebø | Cuatro penaltis no pitados, Iniesta 93' |
| 2 | Corea del Sur 0-0 España (5-3 pen.) · Mundial 2002 | Gamal Al-Ghandour | Goles anulados de Baraja y Morientes |
| 1 | Corea del Sur 2-1 Italia · Mundial 2002 | Byron Moreno | Expulsión de Totti, gol de Tommasi anulado |
| Cierre | — | — | VAR y llamada a comentar |

El texto de la locución está en `peores-arbitrajes.json` (escrito “como
suena” para la voz Piper) y los rótulos en pantalla en
`src/PeoresArbitrajes/beats.ts`.

## Edición

- Cuenta atrás con un golpe de transición (#8 → #1) entre partidos.
- Cada frase de la locución es un plano: ficha del partido, marcador de TV,
  repetición en pizarra táctica con congelado, tarjetas, ficha del árbitro,
  titulares de periódico, citas y cifras.
- Rótulos grandes con palabras clave resaltadas, efectos de sonido, música de
  fondo sintetizada (`scripts/make-music.py`, sin derechos) y ambiente de
  estadio.

## Meter tus clips o fotos

Guarda cada archivo en `public/media/` con el id de la frase que debe cubrir
(`c03.mp4`, `d03.jpg`…), ejecuta `node scripts/scan-media.mjs` y vuelve a
renderizar. Detalles en `public/media/LEEME.md`.

## Comandos

```console
npm run dev                                   # previsualizar en Remotion Studio
node scripts/scan-media.mjs                   # registrar clips/fotos de public/media
npx remotion render Peores-Arbitrajes out/peores-arbitrajes.mp4
```

Regenerar la voz:

```console
# Piper (gratis, offline); instalación en scripts/generate-voiceover-piper.py
python3 scripts/voiceover-piper.py es-carlfm-x-low.onnx guiones/peores-arbitrajes.json \
  public/voiceover/arbitrajes src/PeoresArbitrajes/voiceover.generated.ts

# ElevenLabs (voz más natural)
ELEVENLABS_API_KEY=... node scripts/voiceover-elevenlabs.mjs <voiceId> guiones/peores-arbitrajes.json \
  public/voiceover/arbitrajes src/PeoresArbitrajes/voiceover.generated.ts
```

La duración de cada plano se ajusta sola a la nueva locución.
