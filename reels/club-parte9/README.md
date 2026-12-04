# Club Cabezón · Parte 9 — "Mi primer video largo"

Reel vertical 1080x1920 (≈21 s) en Estilo Cabezón 3D. El entrenador detiene todo ("¡ALTO!"),
invita a ver el **primer video largo** del canal, narrado por su **primo Paulo** (personaje nuevo:
chaqueta verde, gorra naranja y auriculares con micrófono), sobre **las mayores polémicas
arbitrales de la historia**, y avisa que **el short de la final no sale hasta que el video largo
llegue a 100 likes**.

| Escena | Voz | En pantalla |
|---|---|---|
| hook | ¡Alto! La final ya se jugó… pero todavía no la vas a ver. | PARTE 9 · ¡ALTO! · sello "LA FINAL BLOQUEADA" + candado |
| largo | Antes, una sorpresa: ¡subimos nuestro primer video largo! | ¡SORPRESA! · tarjeta del video (VAR, tarjeta roja, ¿FUE PENAL?) |
| paulo | Y lo narra mi primo… ¡Paulo! | Paulo aparece junto al entrenador · ¡PAULO! · MI PRIMO |
| polemica | Es sobre las mayores polémicas arbitrales… ¡de la historia! | árbitro con tarjeta roja · entrenador con las manos en la cabeza |
| ojo | Pero ojo… el short de la final no sale… | ¡OJO! · sello "NO SALE" + candado |
| meta | hasta que el video largo llegue a… ¡cien likes! | barra 0→100 likes · "LA FINAL SE DESBLOQUEA" · fuegos artificiales |
| cta | ¡Corre a verlo, dale like y comenta ya! | VER VIDEO LARGO · ¡DALE LIKE! · ¡COMENTA YA! · AQUÍ → |

## Voz
`vo/` contiene la voz provisional (Piper `es-carlfm-x-low`). El texto para ElevenLabs
(Marcos The Agent, `eleven_v4`) está en `voz/texto-elevenlabs.txt`. Cuando tengas el mp3:
guárdalo en `voz/`, escribe `voz/timeline.json` con `tl` (s01..s07) y, si quieres, `marks`
(`alto`, `bloq`, `paulo`, `historia`, `nosale`, `likes`), y vuelve a renderizar:

```
python3 make_vo.py manual voz/marcos.mp3 voz/timeline.json vo/
python3 render.py vo/ x --fonts fonts/ --export3d scene3d
node scene3d/render3d.js scene3d three.module.js f3d/ <frames> --workers 4
python3 render.py vo/ video.mp4 --fonts fonts/ --bg3d f3d/
python3 mix.py vo/ <carpeta sfx> video.mp4 reel-club-parte9.mp4
```
