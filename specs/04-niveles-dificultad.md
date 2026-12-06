# SPEC 04 — Seis niveles con dificultad creciente y bloques gray

> **Status:** Implemented
> **Depends on:** SPEC 01, SPEC 02, SPEC 03
> **Date:** 2026-12-06
> **Objective:** El juego pasa a tener 6 niveles con distribución de bloques distinta en cada uno, cuya dificultad aumenta con la velocidad de la bola, una pala más estrecha, más filas y bloques gray de 2 golpes.

## Alcance

**Dentro:**

- 6 niveles, todos rediseñados: cada uno con una distribución de bloques distinta (los 3 actuales se sustituyen).
- Parámetros fijos por nivel: velocidad de la bola, ancho de la pala y número de filas.
- Bloque `gray` de 2 golpes en los niveles 4, 5 y 6; vale 100 puntos al romperse.
- El bloque gray golpeado una vez se dibuja semitransparente (`globalAlpha = 0.5`) con su mismo sprite.
- Primer golpe al gray: la bola rebota, suena `ball-bounce.mp3` y no puntúa. Segundo golpe: se comporta como cualquier bloque (puntos, `break-sound.mp3`, explosión de la SPEC 02).
- Al romper todos los bloques del nivel 6 aparece Victoria.
- Cambios solo en `game.js`.

**Fuera de alcance (para futuras specs):**

- Pausa y selector de nivel (SPEC 05).
- Récord o niveles desbloqueados guardados en `localStorage`.
- Power-ups, láseres o bloques indestructibles.
- Sprite o animación propia del gray dañado (grietas, etc.).
- Editor de niveles o niveles generados por código.

## Modelo de datos

`LEVELS` pasa de ser una lista de matrices a una lista de objetos con los parámetros del nivel.

```js
// Un nivel: layout de 10 columnas; cada celda es una clave de color o null
// { speed: 320, paddleW: 120, layout: [[...10 celdas], ...] }
const LEVELS = [ /* 6 niveles */ ];

const POINTS = { red: 70, yellow: 60, cyan: 50, magenta: 40, hotpink: 30, green: 20, gray: 100 };
const HITS   = { gray: 2 };  // golpes necesarios; los colores ausentes valen 1

// Un bloque: { x, y, w, h, color, points, hits, alive, explodingT }
// hits: golpes que le quedan; al llegar a 0 se aplica la lógica de rotura de la SPEC 02
```

Tabla de dificultad:

| Nivel | Velocidad (px/s) | Pala (px) | Filas | Gray | Distribución                      |
| ----- | ---------------- | --------- | ----- | ---- | --------------------------------- |
| 1     | 320              | 120       | 6     | No   | Franjas completas por color       |
| 2     | 350              | 112       | 6     | No   | Tablero de ajedrez                |
| 3     | 385              | 104       | 7     | No   | Pirámide invertida                |
| 4     | 420              | 96        | 7     | Sí   | Diamante con núcleo gray          |
| 5     | 460              | 88        | 8     | Sí   | Columnas separadas por muros gray |
| 6     | 500              | 80        | 8     | Sí   | Fortaleza con marco gray          |

Reglas:

- `loadLevel(level)` crea los bloques, fija `ball.speed = LEVELS[level - 1].speed` y `paddle.w = paddleW`, manteniendo el centro de la pala y sin salir del canvas.
- Se eliminan `BASE_SPEED` y `SPEED_PER_LEVEL`: la velocidad sale solo de la tabla.
- Con 8 filas el último bloque termina en y = 60 + 8 × 24 = 252, lejos de la pala (y = 450).
- Los bloques gray cuentan para el fin de nivel: hay que romperlos.
- Su explosión usa `EXPLOSION_FRAMES.gray` (que reutiliza los frames de `red`, según el asset).

## Plan de implementación

1. Convertir `LEVELS` en objetos `{ speed, paddleW, layout }` con los 3 layouts actuales, y hacer que `loadLevel` aplique velocidad y ancho de pala. Eliminar `BASE_SPEED` y `SPEED_PER_LEVEL`. Prueba: el juego funciona como antes; en el nivel 2 la pala mide 112 px.
2. Añadir `HITS`, `POINTS.gray` y el campo `hits` a los bloques. En la colisión, si `hits > 1` se resta un golpe, rebota y suena `bounce` sin puntuar. En `draw`, el gray con `hits === 1` se dibuja con `globalAlpha = 0.5`. Prueba: con `loadLevel` desde la consola sobre un layout con gray, el primer golpe lo atenúa y el segundo lo rompe.
3. Rediseñar los layouts de los niveles 1, 2 y 3 según la tabla. Prueba: cada nivel muestra su distribución.
4. Añadir los niveles 4, 5 y 6 con bloques gray. Prueba: tras el nivel 3 carga el 4; tras el 6 aparece Victoria.

## Criterios de aceptación

- [x] Abrir `index.html` no produce errores en la consola.
- [x] Existen 6 niveles y ninguno repite la distribución de bloques de otro.
- [x] En cada nivel la velocidad de la bola y el ancho de la pala coinciden con la tabla.
- [x] Los niveles 1–2 tienen 6 filas, los 3–4 tienen 7 y los 5–6 tienen 8.
- [x] Solo los niveles 4, 5 y 6 contienen bloques gray.
- [x] El primer golpe a un gray lo deja semitransparente, rebota la bola, suena `ball-bounce.mp3` y no suma puntos.
- [x] El segundo golpe a un gray suma 100 puntos, suena `break-sound.mp3` y reproduce la explosión.
- [x] El nivel no termina mientras quede un gray sin romper.
- [x] Al romper todo el nivel N (1–5) carga el N+1 conservando puntos y vidas.
- [x] Al romper todo el nivel 6 aparece Victoria.
- [x] Al perder una vida, la pala conserva el ancho del nivel actual.
- [x] No se añaden archivos de código ni dependencias; `package.json` sigue sin existir.

## Decisiones

- **Sí:** 2 specs en lugar de una. La petición tocaba 4 áreas (niveles, gray, pausa, selector); esta spec cubre niveles y gray, la SPEC 05 pausa y selector.
- **Sí:** rediseñar los 6 niveles. El usuario prefirió layouts nuevos en vez de conservar los 3 de la SPEC 01.
- **Sí:** parámetros fijos por nivel en `LEVELS`. Es explícito y fácil de ajustar.
- **No:** multiplicar la velocidad un 10 % por nivel (SPEC 01). Con niveles seleccionables (SPEC 05), la velocidad debe depender solo del nivel, no del camino recorrido.
- **Sí:** dificultad combinada de velocidad, pala, filas y gray, según lo pedido.
- **Sí:** gray dañado semitransparente. No hay sprite de daño en el spritesheet y no se dibujan sprites por código (SPEC 02).
- **No:** grietas dibujadas por código. Rompe esa regla.
- **Sí:** 100 puntos solo al romper el gray. El primer golpe no puntúa.
- **Sí:** primer golpe al gray suena como rebote. El bloque no se rompe, así que `break-sound.mp3` queda reservado a la rotura (coherente con la SPEC 03).
- **Sí:** esta spec revierte la exclusión del gray de las SPEC 01 y 02, tal como allí se anticipaba ("spec de bloques especiales").
- **Sí:** los valores de la tabla son un punto de partida y se ajustan al probar.

## Riesgos

| Riesgo                                                    | Mitigación                                                                                     |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| A 500 px/s la bola atraviesa bloques o la pala            | Se mantiene `dt` limitado a 1/30 s: ~17 px por paso, menos que la altura de un bloque (24 px). |
| La pala cambia de ancho y queda fuera del canvas          | `loadLevel` conserva el centro y limita `paddle.x` a `[0, CANVAS.w - paddle.w]`.               |
| `globalAlpha` se queda a 0.5 y atenúa el resto del dibujo | Restaurar `globalAlpha = 1` justo después de dibujar el gray dañado (o usar `save`/`restore`). |
| Niveles 5–6 demasiado difíciles                           | Valores de la tabla ajustables sin cambiar la estructura.                                      |

## Qué **no** entra en esta spec

- Pausa y selector de nivel (SPEC 05).
- Persistencia de récord o de niveles.
- Power-ups, láseres o bloques indestructibles.
- Sprite propio del gray dañado.

Cada uno de estos puntos, si se hace, va en su propia spec.
