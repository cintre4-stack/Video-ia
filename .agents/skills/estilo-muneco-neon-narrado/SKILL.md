---
name: estilo-muneco-neon-narrado
description: Crear shorts verticales 2D (1080x1920, 30 fps, ~40 s) con gancho viral que resumen una historia o capítulo con muñecos cabezones originales, fondos neón de noche, narración en español, subtítulos grandes de 2-4 palabras y música de fondo que baja cuando habla el narrador. Usar cuando pidan "un short/reel con gancho viral", "estilo animación 2D" de un videojuego, serie o historia, o "el estilo del video de Vice City". Hecho con Remotion + Piper (voz offline) o ElevenLabs.
---

# Estilo Muñeco Neón Narrado

Referencia: `src/ShortViceCity/` de este repo (capítulo 1 de Vice City). La carpeta `plantilla/` de esta skill trae el código listo para copiar.

## Antes de empezar
Pide solo lo que falte: historia/capítulo, duración (por defecto ~40 s), voz (Piper gratis y offline, o ElevenLabs) y si traen música. Si dan audio o video con la canción, extrae el audio con ffmpeg a `public/music/`.

## Regla de derechos (importante)
- Personajes, escenarios y logos **siempre originales**. No copiar personajes, arte, logos ni estilo visual del juego/serie, aunque pidan "arte del juego".
- Se pueden nombrar los personajes en la narración y los subtítulos.
- Si quieren material real, que suban sus propias capturas o clips; se montan como recuadros o fondos. Avisar que la plataforma puede reclamar el audio o video.
- Avisar que la música con copyright puede silenciarse en TikTok/YouTube.

## Personaje (Muneco.tsx)
Cabeza blanca circular (~40% del alto), contorno #1d1216 grueso, torso cápsula, brazos y piernas de línea curva, zapatos ovalados blancos, ojos ovalados, cejas expresivas. Props: `mood` (neutral, happy, sad, surprised, angry, thinking, scared), `gesture` (idle, point, armsUp, phone, case, run, fist, shrug), `shadow` (silueta oscura con ojos de color para villanos o jefes), `glasses`, `shades`, `hair`, `talking`. Rebote suave y parpadeo cada 3 s ya incluidos. Dar a cada personaje una chaqueta y un detalle distinto (gafas, pelo, color).

## Escena y composición
- 1080x1920, 30 fps. Paleta: azul noche #1b2147, rosa #ff4fa3, cian #2fe0e8, morado #6b3fa0, amarillo #ffc933.
- Zona segura: badge arriba (y≈210), texto grande (y≈300-450), personajes entre y≈800 y 1400, subtítulos en y≈1430. Nada importante en los últimos ~380 px (interfaz de la app).
- Pocos objetos grandes que ilustren lo narrado (maleta, teléfono, billetes, rejas). Entradas con pop (`usePop`).
- Cambio de plano cada 2-4 s: una escena por frase de narración, con transiciones alternas fade/slide/wipe de 8 frames.
- `Camera` da zoom lento y sacudida en momentos de impacto.
- Variante vaporwave (opcional, si lo piden): `Vapor.opcional.tsx` añade cielo degradado, sol con rendijas, rejilla en perspectiva y capa VHS.

## Estructura del guion (gancho viral)
1. **Gancho (0-3 s):** frase de impacto con número o contraste ("15 años en prisión… y en su primer día libre lo pierde todo").
2. Una escena por beat de la historia, frases cortas (3-5 s), tensión creciente.
3. **Giro / traición** antes del final.
4. **Cierre con pregunta + CTA:** "¿Quién le tendió la trampa? ¡Sígueme para la parte dos!" (la escena final dura un poco más y muestra un botón "SÍGUEME · PARTE 2").

## Producción
1. Escribir `guiones/<nombre>.json` (ver `plantilla/guion-ejemplo.json`): `lines: [[id, texto]]`, `speed` opcional. Escribir los nombres en inglés tal como suenan en español para Piper ("Tomi Verchéti", "Váis Siti").
2. Voz offline: `pip install piper-tts==1.8.0`, bajar `voice-es-carlfm-x-low` (ver `scripts/generate-voiceover-piper.py`), luego `python3 scripts/voiceover-piper.py <modelo.onnx> guiones/<n>.json public/voiceover/<n> src/<Carpeta>/voiceover.generated.ts`. Genera los mp3 y las duraciones en frames. Con ElevenLabs: pedir confirmación al usuario antes de gastar créditos.
3. Copiar `plantilla/` a `src/<Carpeta>/`, crear `Scenes.tsx` (una escena por línea) y ajustar `timeline.ts` (`SCENES`, `SUBS` con 2-4 palabras por bloque, MAYÚSCULAS). Registrar la composición en `src/Root.tsx`.
4. Música: `Audio` con `volume` en función del frame y ducking bajo la voz (0.42 → 0.16), fade in/out.
5. Verificar: `npx tsc --noEmit`, luego cuadros con `npx remotion still <id> out.jpg --frame=N --scale=0.5` y un contact sheet con ffmpeg. Revisar texto legible, nada tapado por el badge o los subtítulos, personaje consistente.
6. Render: `npx remotion render <id> out/<n>.mp4`. Si Remotion no puede descargar Chrome, usar `--browser-executable=<ruta de chrome-headless-shell instalado>`.
7. Entregar el MP4 y recordar que los subtítulos se reparten por longitud de texto dentro de cada frase, no palabra por palabra.
