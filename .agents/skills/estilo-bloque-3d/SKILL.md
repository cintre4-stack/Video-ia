---
name: estilo-bloque-3d
description: Hacer reels verticales 3D de fútbol en "Estilo Bloque 3D" (muñecos de piezas de plástico con cabeza cúbica y cara impresa, estadio de juguete con público en cubos, marcador-ladrillo, cámaras de retransmisión) con Remotion + @remotion/three. Usar cuando pidan este estilo, "estilo bloques", "estilo juguete 3D", "tipo Roblox" o pasar una jugada/reel existente a 3D.
---

# Estilo Bloque 3D

Reels verticales 1080x1920 a 30 fps con muñecos de bloques en 3D. Todo el kit vive en
`src/Bloque3D/`; el ejemplo de referencia completo es `src/Bloque3D/CornerBloque3D.tsx`
(córner rápido Trent → Origi, Anfield 2019). **Léelo antes de escribir una jugada nueva** y
parte de `template.tsx` de esta skill.

## Identidad visual (no negociable)

- Muñecos originales de piezas redondeadas: piernas, torso, brazos, cabeza cúbica con cara
  impresa. Nada de logos, nombres ni personajes de Roblox u otros juegos/marcas: es una
  estética "juguete de bloques", no una copia.
- Césped con franjas y rejilla de "botones" (placa de piezas), noche con focos, público en
  cubos de colores del equipo local, vallas con texto propio.
- Plástico brillante (`roughness ~0.45`), sombras duras, colores saturados.
- UI 2D encima: marcador-ladrillo con botones, textos con fuente `display` (Lilita One),
  contorno grueso `C.ink`, sombra inferior, entrada con rebote. Reutiliza `Caption` de
  `src/Reel9320/Hud.tsx`.
- Jugadores reales = caricaturas de bloque reconocibles solo por equipación, dorsal, piel
  y un rasgo (pelo, barba). Definirlos en `src/Bloque3D/looks.ts`.

## Piezas disponibles

| Pieza | Archivo | Uso |
|---|---|---|
| `BlockAvatar` | `BlockAvatar.tsx` | `position`, `facing` (yaw, 0 = +z), `pose`, `t` (=frame), `action` 0..1, `mood`, `phase`, `scale`, `diveSide` |
| `faceTowards(from, to)` | `BlockAvatar.tsx` | yaw para mirar a un punto `[x, z]` |
| Poses | | `idle`, `walk`, `run`, `kick` (action: carga <0.45, golpeo después), `celebrate`, `dive`, `sad` |
| Moods | `textures.ts` | `neutral`, `happy`, `shout`, `worried`, `sad` |
| `Stadium` | `Arena.tsx` | césped + gradas + público (`excite` 0..1) + vallas + focos; `palette`, `awayPalette` |
| `Goal` | `Arena.tsx` | portería en x=0; `shake` 0..1 agita la red |
| `CornerFlag`, `Ball` | `Arena.tsx` | banderín (`z = ±CORNER_Z`), balón low-poly (`spin`) |
| `GOAL`, `CORNER_Z`, `PITCH` | `Arena.tsx`, `textures.ts` | medidas |

### Coordenadas (1 unidad ≈ 1 "stud")

- Línea de gol en `x = 0`, portería centrada en `z = 0` (de `z=-7.3` a `7.3`, alto 5.6,
  fondo hacia `+x`). El campo va hacia `-x` hasta `x = -120` (medio campo).
- Banda en `z = ±78`, córner en `(−0.4, ±77)`. Punto de penalti `(−25.3, 0)`, área hasta
  `x = −38`, área chica hasta `x = −12.6`.
- Muñeco ≈ 4.9 de alto; radio del balón 0.55 (centro a `y = 0.55` en el suelo).
- Gradas desde `x = 12` (fondo) y `|z| = 88` (laterales): **ninguna cámara fuera de esos
  límites** o la tapa una pared.

## Flujo de trabajo

1. **Guion y tiempos.** Si la jugada ya existe en 2D (p. ej. `src/ReelAnfield/Plays.tsx`),
   copia sus fotogramas clave para que la locución existente siga cuadrando. Si es nueva,
   define beats (`TURN`, `CROSS`, `STRIKE`, `GOAL`...) como constantes exportadas.
2. **Looks.** Añade los jugadores en `looks.ts` con `Kit3D` (`shirt`, `shirt2`+`pattern:
   "stripes"`, `shorts`, `socks`, `number`, `numberColor`).
3. **Escena.** Copia `template.tsx` a `src/Bloque3D/<Nombre>.tsx`. Escribe:
   - `ballAt(f)`: trayectoria por tramos con `interpolate`/`lerp3` y arcos `sin(t·π)·altura`.
   - Por jugador: posición, `facing`, `pose`, `action`, `mood` como funciones del frame.
   - `excite` del público: ~0.12 antes del gol, 1 después.
4. **Cámaras.** Lista `SHOTS` con `from`, `pos(f)`, `look(f)`, `fov`; cortes secos con
   flash blanco suave (0.35). Receta que funciona en vertical:
   - Plano general alto dentro del estadio mirando a la zona de la jugada.
   - Plano bajo "por encima del hombro" del lanzador.
   - Cámara alta detrás del área mirando campo arriba (encuadra centro + remate en vertical).
   - Contraplano desde detrás de la red (`x ≈ 9–10`) en el gol.
   - Órbita alrededor del goleador celebrando (radio ~14, altura 5.5, mirar a `y ≈ 4.6`
     para que no tape los textos de arriba).
5. **UI y audio.** Marcador-ladrillo arriba (`top ≈ 250`), `Caption` en `top ≈ 430`,
   gritos tipo `¡RÁPIDO!` / `¡GOL!`. Zona segura: nada clave por encima de 220 px ni por
   debajo de 1540 px. Voz con `<Audio>` dentro de `<Sequence>`, efectos con `Sfx`
   (`public/sfx`), ambiente `crowd.wav` a 0.14.
6. **Registrar** en `src/Root.tsx`, dentro de `<Folder name="Estilo-Bloque-3D">`.
7. **Comprobar** (ver abajo), revisar los fotogramas y corregir antes de renderizar entero.

## Reglas técnicas (Remotion + three)

- Todo dentro de `<ThreeCanvas width height shadows gl={{ antialias: true }}>`.
- **Prohibido `useFrame()`** y cualquier animación que no salga de `useCurrentFrame()`.
  Pasa `frame` como prop a la escena y deriva todo de él.
- La cámara se mueve con un componente `CameraRig` que usa `useThree` +
  `useLayoutEffect` (se ejecuta antes de que ThreeCanvas pinte el frame).
- `<Sequence>` dentro del canvas siempre con `layout="none"`.
- Espera a la fuente antes de montar el canvas (`useFontsReady` del ejemplo): las texturas
  de dorsales se dibujan una vez y se cachean; sin esa espera saldrían con otra fuente.
- Geometrías y materiales compartidos a nivel de módulo o con `useMemo`; el público va en
  `instancedMesh` (una matriz por asiento, actualizada en `useLayoutEffect`).
- Nada de `Math.random()`: usa el `rand(i)` determinista de `Arena.tsx`.

## Comprobar y renderizar

```bash
npx tsc --noEmit && npx eslint src
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
# fotogramas sueltos (uno por toma) a media resolución
npx remotion still <Id> /ruta/scratchpad/f120.png --frame=120 --gl=angle --scale=0.5 --browser-executable=$B
# vídeo completo (~2 min para 8 s)
npx remotion render <Id> out/<nombre>.mp4 --gl=angle --browser-executable=$B --concurrency=4
```

En entornos sin la ruta de arriba, quita `--browser-executable`. `--gl=angle` es
obligatorio para que WebGL funcione en headless.

Revisa en los fotogramas: que ninguna grada tape la cámara, que el balón y los
protagonistas estén en el encuadre, que los textos no tapen caras, que los dorsales se
lean y que los cortes no sean bruscos.

## Errores conocidos

- Cámara con `|z| > 85` o `x > 10` → queda detrás de una grada y se ve una pared gris.
- `look` que sigue al balón con poco peso → en vertical el campo de visión horizontal es
  estrecho (~30°); mezcla el balón con un punto fijo (`lerp3(ball, punto, 0.4)`).
- Flash de corte + flash de gol solapados → imagen lavada; separa los cortes ≥ 4 frames
  del gol o baja uno de los dos.
- `facing` mal: el frente del muñeco es `+z` local; usa siempre `faceTowards`.
