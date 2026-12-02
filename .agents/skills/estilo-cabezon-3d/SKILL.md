---
name: estilo-cabezon-3d
description: Hacer reels verticales (1080x1920) en "Estilo Cabezón 3D" (serie "Club Cabezón" / "Mi nuevo club"): personajes cabezones low-poly en 3D con three.js, gráficos pop encima, subtítulos palabra por palabra, voz de ElevenLabs (Marcos) sincronizada. Usar cuando se pida una nueva parte de la serie o un video en este estilo.
---

# Estilo Cabezón 3D (serie Club Cabezón)

Reels verticales 1080x1920 a 30 fps. Cada parte vive en `reels/club-parteN/` (la 2 a la 8 ya existen; la 1 es un video
original sin código). **Para una parte nueva, copia la última** (`cp -r render.py mix.py make_vo.py fonts scene3d`
de `reels/club-parte8` a `reels/club-parte(N+1)`) y cambia solo lo de la historia. Mira `reels/README.md` y el README de cada parte.

## El estilo
- Personajes con cabeza enorme y cuerpo de bola, mundo low-poly (pinos de conos, cancha de rayas), noche con focos o atardecer.
- El entrenador: gorra azul, bigote, chaqueta roja (`setCoach` en `scene3d/scene.js`). Jugadores: `RED_T` (FC Stuat, 11) y `GREY_T` (rival; en cada parte cambia el color).
- Colores saturados, rojo y amarillo protagonistas. Gráficos 2D encima (PIL): letras gordas amarillas con borde, sellos, tarjetas, marcador, confeti.
- Subtítulos palabra por palabra, palabras clave en amarillo (`SUBS` en `render.py`, `*palabra*` = amarillo).
- Los nombres de usuario de los 11 titulares salen **escritos** sobre la cabeza (`TAG_NAMES`, `tagCfg`); **nunca se dicen en voz alta**.
- Cada parte: gancho viral en los primeros 2 s, historia con sellos y marcadores, cierre "¡COMENTA YA!". Las metas de dinero: like = $1, comentario = $10, suscripción = $100.

## Cómo está armado (por parte)
- `guion.json`: líneas `s01..sNN` (una por escena) para la voz provisional Piper.
- `render.py`: `SUBS` (subtítulos), `NAMES` (una escena por línea, mismo orden), `MARKS` (instantes de goles/sellos), una función `sc_*` por escena (gráficos 2D), `frame()`.
- `scene3d/scene.js`: `shot(name, lt, dur, t)` con un `case` por escena (cámara, personajes, estadio). `scene3d/render3d.js` renderiza frames con Chromium headless.
- `mix.py`: música + efectos (`public/sfx/*.wav`) + voz, con los instantes de las marcas.
- `make_vo.py`: `piper` (voz provisional) o `manual` (toma de ElevenLabs con `voz/timeline.json`).
- `voz/timeline.json`: `tl` = {sNN: [inicio, fin]} en segundos de la voz y `marks` = instantes (goles, sellos). **Todo el video se re-temporiza solo** a partir de esto.

## Receta
1. Dependencias: `python3` con `pillow numpy fonttools brotli`; `ffmpeg`; Node + `playwright` (Chromium ya instalado); three.js `npm pack three@0.170.0` y extraer `package/build/three.module.js`. Fuente: convertir `public/fonts/LilitaOne.woff2` a `fonts/LilitaOne.ttf` con fonttools (y copiar el woff2 a `scene3d/`).
2. Voz provisional: `pip install piper-tts==1.8.0`; modelo `es-carlfm-x-low` de `github.com/rhasspy/piper/releases/download/v0.0.2/voice-es-carlfm-x-low.tar.gz` (Hugging Face está bloqueado). `python3 make_vo.py piper <modelo.onnx> guion.json vo/`.
3. `python3 render.py vo/ x --fonts fonts/ --export3d scene3d` (escribe `scenes.json` y `env.json`).
4. Prueba barata antes del render completo: `node scene3d/render3d.js scene3d <three.module.js> f3dtest/ <frames> --only <frames separados por coma> --workers 4` y `python3 render.py vo/ preview.png --fonts fonts/ --preview --bg3d f3dtest/`. Revisa la hoja de contacto (cámaras, textos cortados, nombres tapados).
5. Render completo (**tarda 5–20 min: córrelo en segundo plano con timeout largo, ~7200000 ms**): `node scene3d/render3d.js ... --workers 4` → `python3 render.py vo/ video.mp4 --fonts fonts/ --bg3d f3d/` → `python3 mix.py vo/ ../../public/sfx video.mp4 reel-club-parteN.mp4`.
6. Revisa 10–15 fotogramas del mp4 final y el volumen (`volumedetect`), y manda el video al usuario.

## Voz de ElevenLabs (Marcos)
- El usuario genera el mp3 (`eleven_v4`, voz **Marcos The Agent** `eEyWolF7iBpMA65GbtAm`) con un texto en este formato: una línea por frase, tono entre corchetes (`[excited]`, `[whispers]`, `[shouting]`…), MAYÚSCULAS = énfasis, `…` = pausa. Las etiquetas no se leen. Dale siempre ese texto (y pregunta la duración objetivo; Marcos habla ~2.5 palabras/s con pausas).
- La cuenta suele no tener créditos y el conector se desconecta: no intentes generar; entrega la parte con Piper y el texto en el README.
- Cuando llegue el mp3: guárdalo en `voz/`, mide pausas con `ffmpeg -af silencedetect=noise=-35dB:d=0.2`, **transcribe cada trozo con Whisper offline** (`pip install sherpa-onnx` + modelo `sherpa-onnx-whisper-base` de `github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/`, `language='es'`) para saber qué frase es cada trozo, escribe `voz/timeline.json` (`tl` + `marks` en el instante en que se dice cada número/gol) y corre `python3 make_vo.py manual voz/<toma>.mp3 voz/timeline.json vo/`. Si no cuadra el tiempo, el video se estira o recorta solo (las escenas siguen las pausas).

## Trampas conocidas
- Una escena = una línea de voz; si añades o quitas líneas, actualiza a la vez `guion.json`, `SUBS`, `NAMES`, `FN` y el `shot()`.
- Los eventos con marca deben caer dentro de su escena y con ~1 s de antelación para la jugada.
- Cámara de estadio: cámara en x≈SX-22 mirando a +x; tapar el centro con un defensa cercano arruina el plano (ocúltalo).
- `vo/`, `fonts/` y los `f3d/` no se suben al repo; sí `voz/`, `scene3d/`, scripts y el mp4 final.
- El hook de la sesión pide commit + push a la rama de la sesión tras cada cambio.
