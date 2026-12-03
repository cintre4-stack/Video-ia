# Las 8 mayores polémicas arbitrales de la historia del fútbol

Video de YouTube horizontal (1920×1080, 30 fps), **10:00**. Estilo "expedientes": fondo de papel blanco
arrugado, fotos y clips de los partidos pegados con cinta adhesiva, fichas escritas a máquina, notas a
rotulador y un sello rojo al cerrar cada caso. Sin animaciones de muñecos.

- Composición: `Polemicas-Arbitrales` (carpeta *YouTube* en Remotion Studio)
- Miniatura: `Polemicas-Miniatura` (1280×720)
- Narración (texto para la voz): `guiones/polemicas-arbitrales.json`
- Huecos de fotos/clips: `guiones/polemicas-media.json`

## Cómo poner los clips y las fotos

1. Consigue el material de cada hueco (lista abajo). Cada archivo va en `public/polemicas/<id>.<ext>`,
   por ejemplo `public/polemicas/c1-iniesta.mp4` o `public/polemicas/c4-mano.jpg`.
   Valen `mp4`, `webm`, `mov`, `jpg`, `png` y `webp`. Cualquier hueco acepta foto o clip.
2. Recorta los clips a la jugada (5–15 s bastan: si el clip es más corto que la escena, se repite en bucle).
   El sonido original del clip suena bajito (12 %) por debajo de la voz.
3. Ejecuta `npm run polemicas:media`: detecta los archivos y te dice qué huecos faltan.
4. Revisa en `npm run dev` y renderiza con `npm run polemicas:render` → `out/polemicas-arbitrales.mp4`.
   Miniatura: `npx remotion still Polemicas-Miniatura out/polemicas-miniatura.png`.

Mientras falte un archivo, su hueco se ve como una tarjeta rayada que dice qué va ahí y con qué nombre.

> **Derechos.** Las imágenes de partidos (FIFA, UEFA, televisiones, agencias) tienen copyright.
> Usar fragmentos cortos dentro de un análisis/comentario puede entrar en uso legítimo, pero YouTube
> puede reclamar o desmonetizar el video igualmente. Lo más seguro: fotos con licencia (Getty Images
> editorial, AP, Alamy…) o de Wikimedia Commons con licencia libre (muchas fotos argentinas de 1986 son de
> dominio público), y clips muy cortos y transformados (comentados, con zoom, sin el audio de la TV).

## Capítulos (para la descripción de YouTube)

```
0:00 Intro
0:35 #1 Chelsea vs. Barcelona (2009)
1:51 #2 Corea del Sur vs. Italia (2002)
3:09 #3 Corea del Sur vs. España (2002)
4:04 #4 Argentina vs. Inglaterra (1986)
5:08 #5 Alemania vs. Inglaterra (2010)
6:00 #6 Argentina vs. México (2010)
7:03 #7 Francia vs. Irlanda (2009)
8:05 #8 Inglaterra vs. Alemania Federal (1966)
9:08 Justicia poética
```

## Títulos propuestos

- **8 ROBOS que el fútbol NUNCA olvidará** (recomendado, encaja con la miniatura)
- Los 8 árbitros que CAMBIARON la historia del fútbol
- "Fue un robo": las 8 mayores polémicas arbitrales de la historia
- El árbitro que acabó DETENIDO… y otras 7 polémicas que nadie olvida

## Descripción

```
La mano de Dios, el gol fantasma de Lampard, el Iniestazo y el árbitro que acabó detenido con 6 kg de heroína.
Estas son las 8 mayores polémicas arbitrales de la historia del fútbol. ¿Cuál fue el mayor robo? Te leo en comentarios.

(capítulos de arriba)

#futbol #polemica #arbitro #VAR #mundial #championsleague
```

Etiquetas: polémicas arbitrales, robos fútbol, mano de dios, gol fantasma lampard, iniestazo, byron moreno,
corea españa 2002, mano de henry, wembley 1966, tevez fuera de juego, errores arbitrales.

## Guion y huecos por escena

Texto legible (la versión de `polemicas-arbitrales.json` escribe algunos nombres "como suenan" para la voz).
Entre corchetes, los huecos de imagen de cada escena, en el orden en que aparecen.

### Intro
- **i01** [`i01-mano`, `i01-lampard`, `i01-moreno`] — Un gol con la mano. Un balón que entró de largo y no subió al marcador. Un árbitro que acabó detenido con seis kilos de heroína. Hoy no hablamos de fútbol. Hoy hablamos de robos.
- **i02** [`i02-portada`] + título "LAS 8 MAYORES POLÉMICAS ARBITRALES" — Estas son las ocho mayores polémicas arbitrales de la historia del fútbol… y cuarenta y cuatro años después, el fútbol se cobró su venganza.
- **i03** [`i03-grada`] — Antes de empezar: suscríbete, y dime en los comentarios cuál te parece el mayor robo. Vamos allá.

### Expediente 1 · Chelsea 1-1 Barcelona · 6/5/2009 · Champions, semifinal (vuelta) · Árbitro: Tom Henning Øvrebø
- **c1a** [`c1-portada`] + ficha — Stamford Bridge. En la ida, 0-0 en el Camp Nou.
- **c1b** [`c1-essien`, `c1-ovrebo`] — Min. 9, volea de Essien, 1-0. Aparece el árbitro noruego.
- **c1c** [`c1-penaltis`, `c1-etoo`] — Abidal a Drogba, mano de Piqué, agarrón de Alves a Malouda (falta fuera), disparo de Ballack al brazo de Eto'o.
- **c1d** [`c1-iniesta`] — Hasta cuatro penaltis reclamados. Min. 93: único tiro a puerta del Barça, golazo de Iniesta. Pasa por el gol fuera de casa.
- **c1e** [`c1-ballack`, `c1-drogba`] + sello **4 PENALTIS** — Ballack persigue al árbitro; Drogba: "¡es una desgracia!". Øvrebø sale de Londres escoltado, amenazas de muerte. El Barça gana la Champions.
- **t1** (puente) — Cuatro penaltis sin pitar parece mucho. Pero lo que viene ahora es otro nivel.

### Expediente 2 · Corea del Sur 2-1 Italia (gol de oro) · 18/6/2002 · Mundial, octavos · Árbitro: Byron Moreno
- **c2a** [`c2-portada`, `c2-moreno`] + ficha
- **c2b** [`c2-vieri`] — Vieri adelanta a Italia; Corea empata en el 88. Prórroga con gol de oro.
- **c2c** [`c2-totti`, `c2-tommasi`] — Min. 103: Totti cae en el área, segunda amarilla por simular. Gol de oro de Tommasi anulado por un fuera de juego inexistente.
- **c2d** [`c2-ahn`] — Min. 117: Ahn Jung-hwan, de cabeza. Jugaba en el Perugia; su presidente anunció que no volvería al club.
- **c2e** [`c2-detenido`] + sello **ESCÁNDALO** — Moreno, sancionado en Ecuador por alargar un descuento; en 2010, detenido en el aeropuerto JFK de Nueva York con 6 kg de heroína bajo la ropa.
- **t2** (puente) — …cuatro días después, le tocaba a España.

### Expediente 3 · Corea del Sur 0-0 España (5-3 pen.) · 22/6/2002 · Mundial, cuartos · Árbitro: Gamal Al-Ghandour
- **c3a** [`c3-portada`, `c3-arbitro`] + ficha — Gwangju.
- **c3b** [`c3-baraja`, `c3-morientes`] — Gol de Baraja anulado por una falta que nadie vio; en la prórroga, el linier dice que el centro de Joaquín había salido: el gol de oro de Morientes, anulado. No salió.
- **c3c** [`c3-penaltis`] + sello **2 GOLES ANULADOS** — Falla Joaquín. Corea, que nunca había ganado un partido mundialista antes de 2002, a semifinales.
- **t3** (puente) — …un gol que sí subió al marcador. Con la mano.

### Expediente 4 · Argentina 2-1 Inglaterra · 22/6/1986 · Mundial, cuartos · Árbitro: Ali Bin Nasser
- **c4a** [`c4-portada`] + ficha — Estadio Azteca, cuatro años después de la guerra de las Malvinas.
- **c4b** [`c4-mano`] — Min. 51: Shilton salta; Maradona, 20 cm más bajo, la empuja con la mano izquierda.
- **c4c** [`c4-arbitro`] — El árbitro tunecino mira al linier, que no dice nada. Gol.
- **c4d** [`c4-golsiglo`] + sello **MANO DE DIOS** — Cuatro minutos después, el gol del siglo. Argentina, campeona. "Un poco con la cabeza de Maradona y otro poco con la mano de Dios".
- **t4** (puente) — Saltamos veinticuatro años. Y otra vez, Inglaterra es la víctima.

### Expediente 5 · Alemania 4-1 Inglaterra · 27/6/2010 · Mundial, octavos · Árbitro: Jorge Larrionda
- **c5a** [`c5-portada`] + ficha — Bloemfontein. Alemania gana 2-1, minuto 38.
- **c5b** [`c5-lampard`, `c5-repeticion`] — Disparo de Lampard: larguero, bota claramente dentro, sale. Ni el árbitro ni su asistente lo ven.
- **c5c** [`c5-repeticion`] — Debió ser 2-2; acaba 4-1. Blatter pide perdón.
- **c5d** [`c5-blatter`] + sello **GOL FANTASMA** — Dos años después se aprueba la tecnología de gol. "Ese mismo día, horas más tarde…"

### Expediente 6 · Argentina 3-1 México · 27/6/2010 · Mundial, octavos · Árbitro: Roberto Rosetti
- **c6a** [`c6-portada`, `c6-rosetti`] + ficha — Soccer City, Johannesburgo.
- **c6b** [`c6-tevez`] — Min. 26: vaselina de Messi, rechace, y Tévez en fuera de juego clarísimo marca de cabeza.
- **c6c** [`c6-pantalla`] — El estadio repite la jugada en la pantalla gigante; los mexicanos protestan; Rosetti da el gol.
- **c6d** [`c6-rosetti`] + sello **FUERA DE JUEGO** — 3-1. Rosetti no dirige ni un partido más en el Mundial.
- **t6** (puente) — …un gol con la mano que dejó a un país entero sin Mundial.

### Expediente 7 · Francia 1-1 Irlanda (prórroga) · 18/11/2009 · Repesca Mundial 2010 · Árbitro: Martin Hansson
- **c7a** [`c7-portada`] + ficha — Francia ganó 0-1 en Dublín; Robbie Keane iguala la eliminatoria.
- **c7b** [`c7-henry`] — Min. 103: Henry controla con la mano dos veces y asiste a Gallas.
- **c7c** [`c7-protestas`] — Henry admite la mano. Irlanda pide repetir; la FIFA dice que no.
- **c7d** [`c7-knysna`] + sello **MANO DE HENRY** — La FIFA pagó 5 millones de euros a la federación irlandesa para evitar una demanda. Francia: motín y eliminada en primera fase.
- **t7** (puente) — Y llegamos al último expediente. El más antiguo. El que empezó todo.

### Expediente 8 · Inglaterra 4-2 Alemania Federal (prórroga) · 30/7/1966 · Final del Mundial · Árbitro: Gottfried Dienst
- **c8a** [`c8-portada`] + ficha — Wembley, 2-2 tras 90 minutos.
- **c8b** [`c8-hurst`] — Min. 101: Hurst, larguero, bota en la línea. El árbitro suizo mira a su linier.
- **c8c** [`c8-bahramov`, `c8-copa`] — Tofiq Bahramov dice gol. Hurst firma el único triplete en una final hasta Mbappé (2022). Inglaterra, campeona.
- **c8d** [`c8-estadio`] + sello **¿ENTRÓ?** — Estudios modernos: el balón no entró del todo. El estadio nacional de Azerbaiyán lleva el nombre de Bahramov.

### Cierre
- **o01** [`o01-lampard`, `c8-hurst`] — 44 años después de Wembley, contra la misma Alemania, el balón de Lampard entró y no subió. Justicia poética.
- **o02** [`o02-var`] — Hoy existen el VAR y la tecnología de gol… ¿Cuál fue el mayor robo? Like y suscríbete.
- **Pantalla final (20 s)** — Huecos marcados para los elementos de pantalla final de YouTube (video recomendado y botón de suscripción).

## Audio

- Voz: Piper TTS offline (`es-carlfm-x-low`), generada con
  `python3 scripts/voiceover-piper.py <es-carlfm-x-low.onnx> guiones/polemicas-arbitrales.json public/voiceover/polemicas src/Polemicas/voiceover.generated.ts`
  (instalación de Piper en `scripts/generate-voiceover-piper.py`). Si cambias el texto, vuelve a generarla: la duración de cada
  escena se ajusta sola a la voz.
- **Voz de Marcos The Agent (ElevenLabs, `eEyWolF7iBpMA65GbtAm`)**: el guion completo son ~8.400 caracteres
  (créditos). Con un plan que los cubra:
  `ELEVENLABS_API_KEY=tu_clave npm run polemicas:voz-marcos`
  Usa `guiones/polemicas-arbitrales-elevenlabs.json` (nombres con su ortografía real), guarda los mp3 en
  `public/voiceover/polemicas-marcos` y cambia el video a esa voz automáticamente; las escenas se reajustan a la
  duración de cada frase (el total puede quedar unos segundos por encima o por debajo de 10:00). Si se corta por
  falta de créditos, vuelve a lanzarlo: continúa donde se quedó. Para volver a Piper, regenera con el comando de arriba.
- Música: cama de tensión sintetizada con ffmpeg (`public/music/tension-bed.mp3`), sin derechos de terceros.
- Efectos: `public/sfx` (silbato al inicio, *whoosh* al abrir cada expediente, golpe del sello).
- Fondo de papel: `python3 scripts/make-paper-texture.py public/polemicas/_ui/papel.jpg [semilla]` (otra semilla = otras arrugas).
