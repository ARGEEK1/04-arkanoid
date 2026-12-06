# SPEC 01 — MVP jugable del Arkanoid

> **Status:** Implemented
> **Depends on:** Ninguna
> **Date:** 2026-12-05
> **Objective:** Un Arkanoid jugable en el navegador con ratón, 3 niveles fijos, 3 vidas, puntuación, en HTML, CSS y JavaScript puro sin dependencias.

## Alcance

**Dentro:**

- Un `<canvas>` de 640×480 con pala, bola y bloques dibujados con `assets/spritesheet.js`.
- Control de la pala con el ratón; clic para lanzar la bola.
- 3 niveles fijos definidos a mano como matrices de bloques.
- Bloques de 1 golpe, con puntos según el color.
- 3 vidas, marcador de puntos, vidas y nivel (HUD) dentro del canvas.
- Pantallas: inicio, jugando, Game Over y Victoria. Clic para empezar o reiniciar.
- Funciona abriendo `index.html` con doble clic (scripts clásicos, sin módulos ni `fetch`).

**Fuera de alcance (para futuras specs):**

- Controles de teclado y táctiles.
- Power-ups, bloques de varios golpes (el color `gray` no se usa) y láseres.
- Animación de explosión (`EXPLOSION_FRAMES`).
- Pausa.
- Récord guardado en `localStorage`.
- Editor de niveles, más de 3 niveles, multijugador, versión móvil.
- Sonidos.

## Modelo de datos

Estructuras nuevas en `game.js`. Convenciones: origen arriba a la izquierda, coordenadas en píxeles del canvas, velocidades en píxeles por segundo, `dt` en segundos.

```js
const CANVAS = { w: 640, h: 480 };

// Estado global
const state = {
  screen: 'start',        // 'start' | 'playing' | 'gameover' | 'victory'
  level: 1,               // 1..3
  score: 0,
  lives: 3,
  ballLaunched: false,    // false = bola pegada a la pala
};

const paddle = { x: 260, y: 450, w: 120, h: 14 };     // x = borde izquierdo
const ball   = { x: 0, y: 0, r: 8, vx: 0, vy: 0, speed: 320 };

// Un bloque; color es una clave de SPRITES.blocks
// { x, y, w: 64, h: 24, color: 'red', points: 70, alive: true }
let blocks = [];

// Matriz por nivel: 10 columnas; cada celda es una clave de color o null
const LEVELS = [ /* nivel 1 */, /* nivel 2 */, /* nivel 3 */ ];

// Puntos por color
const POINTS = { red: 70, yellow: 60, cyan: 50, magenta: 40, hotpink: 30, green: 20 };
```

Reglas de física:

- La bola sale de la pala hacia arriba con un ángulo según el punto de impacto: centro ≈ vertical, bordes hasta ±60° respecto a la vertical. La velocidad total (`ball.speed`) es constante.
- Rebota en las paredes izquierda, derecha y superior. Al cruzar el borde inferior se pierde una vida.
- Al chocar con un bloque, este se elimina y la bola invierte `vx` o `vy` según el eje de menor penetración.
- Con la bola sin lanzar, se queda centrada sobre la pala.

## Plan de implementación

1. Crear `index.html` (canvas 640×480, enlaza `style.css`, `assets/spritesheet.js` y `game.js`), `style.css` (canvas centrado, fondo oscuro) y `game.js` con un bucle `requestAnimationFrame` que llama a `loadSpritesheet` y pinta un fondo. Prueba: abrir `index.html` sin errores en consola.
2. Dibujar la pala con `drawSprite(ctx, 'paddle', ...)` y moverla con `mousemove` (limitada a los bordes del canvas).
3. Añadir la bola pegada a la pala; con clic se lanza. Rebotes en paredes y pala con el ángulo según el impacto.
4. Definir `LEVELS` y crear los bloques del nivel 1 con `drawSprite(ctx, 'block_<color>', ...)`. Colisión bola–bloque, eliminación y suma de puntos con `POINTS`.
5. Vidas y HUD: al cruzar el borde inferior se resta una vida y la bola vuelve a la pala; se muestran puntos, vidas y nivel.
6. Máquina de pantallas: pantalla de inicio, Game Over (0 vidas) y reinicio con clic.
7. Niveles 2 y 3: al romper todos los bloques pasa al siguiente nivel conservando puntos y vidas; tras el 3 muestra Victoria. Cada nivel nuevo sube `ball.speed` un 10 %.

## Criterios de aceptación

- [x] Abrir `index.html` con doble clic muestra la pantalla de inicio sin errores en la consola.
- [x] Un clic en la pantalla de inicio empieza el nivel 1 con 3 vidas y 0 puntos.
- [x] La pala sigue el ratón en horizontal y nunca sale del canvas.
- [x] Con la bola sin lanzar, esta permanece centrada sobre la pala; un clic la lanza hacia arriba.
- [x] La bola rebota en las paredes izquierda, derecha y superior.
- [x] Golpear la bola con el borde de la pala la desvía más que golpearla con el centro.
- [x] Romper un bloque lo elimina y suma los puntos de su color según `POINTS`.
- [x] Perder la bola resta una vida y la devuelve a la pala sin lanzar.
- [x] Con 0 vidas se muestra Game Over con la puntuación final; un clic reinicia desde el nivel 1 con 3 vidas y 0 puntos.
- [x] Romper todos los bloques de los niveles 1 y 2 carga el siguiente conservando puntos y vidas.
- [x] Romper todos los bloques del nivel 3 muestra Victoria; un clic reinicia la partida.
- [x] El HUD muestra puntos, vidas y nivel actuales.
- [x] El repositorio no contiene `package.json` ni dependencias externas.

## Decisiones

- **Sí:** scripts clásicos (`index.html` + `style.css` + `game.js`). Funciona con doble clic y es coherente con `assets/spritesheet.js`, que define globals.
- **No:** módulos ES (`src/*.js`). Exigirían servidor estático; es excesivo para un MVP.
- **Sí:** solo ratón. Es lo que el usuario pidió y simplifica la entrada.
- **No:** teclado y táctil en esta spec. Se pueden añadir después sin cambiar el modelo de datos.
- **Sí:** 3 niveles fijos escritos a mano. Dan sensación de progresión sin necesitar generación procedural.
- **No:** nivel generado por código. Más difícil de equilibrar y de verificar.
- **Sí:** ángulo de rebote según el punto de impacto en la pala. Da control al jugador y evita partidas repetitivas.
- **Sí:** bloques de 1 golpe, con puntos por color. El spritesheet ya trae los colores y no requiere estados de daño.
- **No:** bloque `gray` de 2 golpes. Queda para una spec de bloques especiales.
- **No:** sonidos con los dos mp3 existentes. Los navegadores bloquean el audio hasta que hay un gesto del usuario; el clic de inicio lo cumple.
- **No:** animación de explosión, pausa y récord. Quedan fuera para mantener el MVP pequeño.
- **Sí:** las vidas se muestran en el HUD como pelotas (una por vida restante) en lugar de un número. Cambio posterior a la implementación; el criterio "el HUD muestra puntos, vidas y nivel" sigue cumpliéndose.
- **Sí:** valores numéricos iniciales (canvas 640×480, pala 120×14, bola 320 px/s, bloque 64×24, +10 % de velocidad por nivel). Son punto de partida y se ajustan al probar el juego.

## Riesgos

| Riesgo                                                      | Mitigación                                                                                      |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| La bola atraviesa bloques o la pala a alta velocidad        | Mover la bola con `dt` limitado (máx. 1/30 s) y resolver las colisiones tras cada movimiento.   |
| Audio bloqueado por el navegador antes del primer gesto     | El primer `play()` ocurre tras el clic de inicio.                                               |
| Ángulo casi horizontal que alarga la partida                | Limitar el ángulo máximo a ±60° respecto a la vertical.                                         |
| Spritesheet sin cargar al arrancar                          | No iniciar el bucle de dibujo hasta que `loadSpritesheet` invoque su callback.                  |

## Qué **no** entra en esta spec

- Teclado, táctil o mando.
- Power-ups, bloques de varios golpes o láseres.
- Animación de explosión.
- Pausa.
- Récord persistente.
- Más de 3 niveles o editor de niveles.
- Sonidos.

Cada uno de estos puntos, si se hace, va en su propia spec.
