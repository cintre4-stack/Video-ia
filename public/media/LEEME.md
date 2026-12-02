# Tus clips y fotos

Pon aquí los fragmentos de vídeo o las fotos de cada partido. Cada archivo se
llama como la frase de la locución que debe cubrir (los ids están en
`guiones/peores-arbitrajes.json`):

| Partido | Frases |
| --- | --- |
| Intro | i01–i04 |
| #8 Croacia–Australia 2006 | a01–a06 |
| #7 Portugal–Holanda 2006 | b01–b06 |
| #6 Inglaterra–Alemania 2010 | c01–c06 |
| #5 Francia–Irlanda 2009 | d01–d06 |
| #4 Argentina–Inglaterra 1986 | e01–e06 |
| #3 Chelsea–Barcelona 2009 | f01–f06 |
| #2 Corea–España 2002 | g01–g05 |
| #1 Corea–Italia 2002 | h01–h07 |
| Cierre | o01–o02 |

Ejemplos: `c03.mp4` (el gol fantasma de Lampard), `d03.jpg` (la mano de Henry).
Formatos: mp4, mov, webm, m4v, jpg, jpeg, png, webp.

Después ejecuta `node scripts/scan-media.mjs` y vuelve a renderizar. Las
frases sin archivo usan los gráficos animados del vídeo.

Ajustes opcionales en `config.json` (en esta carpeta):

```json
{ "c03": { "start": 12.5, "volume": 0.3, "fit": "cover" } }
```

Usa solo material que tengas derecho a publicar (tuyo, con licencia, o
dentro de lo que permita el uso legítimo/cita en tu país). YouTube suele
bloquear o desmonetizar retransmisiones de partidos subidas sin permiso.
