# Club Cabezón — Mi nuevo club, Parte 8 (Estilo Cabezón 3D)

¡Lo logramos! ($14.000) → remodelamos el estadio (gradas de asientos azules con letras blancas gigantes
"FC STUAT" y "2026", tribuna principal con techo blanco y fachada de ladrillo rojo, inspirado en la foto de
referencia) → vuelta de semifinales contra el Real Gallos con el estadio lleno → nuestro once con sus nombres →
una locura de goles en las dos porterías (6-6) → último minuto, gol del #11: 7-6 (global 9-8) →
¡estamos en la final! (fuegos artificiales) → fiesta el 2 de diciembre en el estadio → todos los
suscriptores invitados. Los nombres solo salen escritos sobre los jugadores.

Versión de 1 minuto: cada gol tiene su jugada contada (minuto, cómo fue y quién marcó; los nombres solo
escritos encima). 1-0 #9 al ángulo (5') → 1-1 de cabeza → 2-1 #10 se lleva a tres (20') → 2-2 de penal →
3-2 #11 de tiro libre (antes del descanso) → 3-3 y 3-4, dos seguidos (60') → la afición canta "¡STUAT!" →
4-4 #7 y 5-4 #6 de volea → 5-5 y 5-6 → 6-6 #9 otra vez (85') → 7-6 #11 en el último minuto (global 9-8).

Tiempos en `marks.ev` (un objeto por gol: `t`, `ours`, `kind` = shot/dribble/freekick/header/volley/penalty,
`who` = índice del jugador, `x0`, `gx`); si faltan, se calculan en `render.py` (`EV_DEF`) dentro de cada frase.
Pasos: igual que la Parte 7.

## Texto para ElevenLabs (eleven_v4, Marcos The Agent `eEyWolF7iBpMA65GbtAm`), ~60 s

```
[excited] ¡Lo LOGRAMOS! ¡Juntamos todo el dinero!

[proud] Y remodelamos el estadio… [amazed] ¡MÍRENLO!

[intense] Vuelta de semis contra el Real Gallos… ¡estadio LLENO!

[proud] Salimos con nuestro once.

[excited] Minuto cinco: el nueve la pone al ÁNGULO… ¡uno a cero!

[worried] Pero el Real Gallos responde de cabeza… uno a uno.

[excited] Minuto veinte: el diez se lleva a TRES… ¡golazo! ¡Dos a uno!

[sighs] Ellos empatan de penal… dos a dos.

[building tension] Antes del descanso, el once de tiro libre… [shouting] ¡tres a dos!

[worried] Segundo tiempo: ellos meten dos seguidos… tres a cuatro.

[proud] Pero la afición no paró de cantar…

[excited] El siete empata… y el seis, de VOLEA… [shouting] ¡cinco a cuatro!

[shocked] ¡Cinco a cinco! ¡Y cinco a seis!

[intense] Minuto ochenta y cinco: el nueve otra vez… ¡seis a seis!

[whispers] Último minuto… el once… [shouting] ¡GOOOL! ¡Siete a seis!

[shouting, hyped] ¡ESTAMOS EN LA FINAL!

[happy] Y el dos de diciembre… ¡FIESTA en el estadio!

[friendly, big smile] Y todos los suscriptores están invitados. [excited] ¡Suscríbete y comenta YA!
```
