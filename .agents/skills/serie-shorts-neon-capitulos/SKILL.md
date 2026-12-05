---
name: serie-shorts-neon-capitulos
description: Producir una SERIE de shorts verticales 2D (partes 1, 2, 3...) que resumen capítulos de un videojuego, serie o historia con muñecos cabezones originales, en dos looks intercambiables (clásico neón-noche y vaporwave), narración en español de una sola pista (ElevenLabs aportada por el usuario o Piper), canción de fondo con ducking y cierre "Sígueme para la parte N". Usar cuando pidan "la parte 2", "otro capítulo", "otro short de la serie", "versión vaporwave" o "ponle este audio al video". Complementa a estilo-muneco-neon-narrado (personaje y escenas).
---

# Serie de shorts neón por capítulos

Base: `src/ShortViceCity/` (vaporwave) y `src/ShortViceCityClasico/` (clásico) de este repo. Personaje, escenas y reglas de derechos están en la skill `estilo-muneco-neon-narrado`; esta skill añade el flujo de **serie** y de **audio de una sola pista**.

## Formato de cada capítulo
- 1080x1920, 30 fps, 40-45 s, 9 frases = 9 escenas. Una carpeta por capítulo: `src/<Serie>Cap<N>/` y `src/<Serie>Cap<N>Clasico/`.
- Badge fijo arriba con serie y capítulo ("VICE CITY · CAPÍTULO N"). Mismo protagonista y mismos colores de ropa en todas las partes (chaqueta magenta, camiseta blanca, pelo peinado atrás; abogado gris con gafas). Personajes nuevos = nueva silueta o color, nunca copiar diseños oficiales.
- **Gancho** en la primera frase (cifra o contraste). **Cliffhanger** en la última: pregunta + "¡Sígueme para la parte N+1!" y botón "➕ SÍGUEME · PARTE N+1" que aparece con pop sobre la última escena.
- Antes de escribir la parte N, recapitular en una frase corta lo ya contado y cerrar la anterior en el mismo punto donde esa terminó.
- Guion en `guiones/<serie>-cap<N>.json` (`lines: [[id, texto]]`, nombres escritos como suenan para Piper). Al pasar el texto al usuario, dárselo en bloque de código y con la ortografía normal.

## Dos looks, mismo código
- **Clásico:** fondos planos azul noche, ciudad y objetos grandes (`Scenes-clasico.tsx`).
- **Vaporwave:** cada escena parte de `<VaporBg palette=... horizon=... />` (cielo degradado, sol con rendijas, rejilla en perspectiva animada, formas flotantes) + `<VhsOverlay />` global (scanlines, tinte rosa/cian, banda y glitch, "▶ PLAY") + subtítulos con borde cian/rosa (`Scenes-vaporwave.tsx`, `Vapor.opcional.tsx` de la skill hermana).
- Paletas por escena: `dusk`, `night`, `hot`, `alarm`, `miami`. Registrar ambas composiciones en `src/Root.tsx` con la misma `durationInFrames`; "el primer video/estilo" = clásico.

## Audio
1. **Una sola pista de voz** (la que sube el usuario, p. ej. ElevenLabs "Dan - Upbeat, Dynamic and Friendly" con eleven_v4) en `public/voiceover/<serie>/narracion.mp3`. Se reproduce entera desde el frame 0; no recortar por frases.
2. Alinear: `python3 .agents/skills/serie-shorts-neon-capitulos/scripts/alinear-audio.py narracion.mp3 guiones/<n>.json` detecta pausas con ffmpeg, reparte las frases y avisa con `REVISAR` si una no cuadra con el texto. Pegar el bloque `LINE_TIMES` en `timeline-narracion-unica.ts`.
3. Si algo sale `REVISAR`, el usuario cambió el texto: **pedirle el texto exacto** (no puedes transcribir desde aquí si no hay STT; el conector de ElevenLabs solo transcribe archivos adjuntos en su app). Si insiste en seguir, avisar claramente de que los subtítulos pueden no coincidir.
4. Cada escena empieza en la pausa anterior a su frase (`boundary`), con transiciones de 8 frames que se solapan; la última escena añade ~24 frames de cola.
5. Música: canción del usuario en `public/music/`, volumen 0.42 → 0.16 mientras habla la voz, fade in/out. Avisar del posible reclamo de derechos.
6. Si no hay audio del usuario: Piper offline (`scripts/voiceover-piper.py`). Con ElevenLabs de pago, confirmar el gasto antes; si la generación se bloquea, no reintentar.

## Verificación y entrega
- `npx tsc --noEmit` y `npx eslint src`.
- Contact sheet: 9 `remotion still` a escala 0.5 en los frames de cada frase (`round(inicio*30)+30`) unidos con `ffmpeg hstack/vstack`. Revisar texto legible, nada bajo el badge ni la zona inferior de la app, subtítulo correcto en cada escena.
- Si Remotion no baja Chrome: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell`.
- Render a `out/<serie>-cap<N>-<look>-<voz>.mp4` (el MP4 no va a git). Entregar clásico y vaporwave, dejar claro qué es cada uno y qué quedó aproximado.
- Commit en la rama de desarrollo y push; no abrir PR si no lo piden.
