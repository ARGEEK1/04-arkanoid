# SPEC 02 — Animación de destrucción de bloques

> **Status:** Implemented
> **Depends on:** SPEC 01
> **Date:** 2026-12-06
> **Objective:** Al romper un bloque se reproduce una animación de explosión de 4 frames (`EXPLOSION_FRAMES`) en su posición, y el cambio de nivel espera a que termine.

## Alcance

**Dentro:**

- Al golpear un bloque, este deja de colisionar y puntúa al instante, pero se dibuja con la animación de explosión de su color antes de desaparecer.
- Duración total de la animación: `EXPLOSION_DURATION` (150 ms), repartida a partes iguales entre los 4 frames del color del bloque.
- Los sprites de la animación salen únicamente de `assets/spritesheet-breakout.png`, a través de `EXPLOSION_FRAMES` en `assets/spritesheet.js`. No se crean ni se dibujan sprites nuevos por código.
- Los frames (32×16 px en el spritesheet) se dibujan con `drawFrame` escalados al tamaño del bloque (64×24 px).
- Si el bloque destruido es el último del nivel, el paso al siguiente nivel (o a Victoria) ocurre cuando termina su animación.
- Cambios solo en `game.js`.

**Fuera de alcance (para futuras specs):**

- Sonidos (`break-sound.mp3`, `ball-bounce.mp3`). Se mantiene la decisión de la SPEC 01.
- Partículas, temblor de pantalla u otros efectos.
- Bloques `gray` de varios golpes (aunque `EXPLOSION_FRAMES.gray` ya existe).
- Animación al perder una vida o al cambiar de nivel.
- Pausa.

## Modelo de datos

Se amplía el bloque de la SPEC 01 sin crear estructuras nuevas ni archivos.

```js
// Un bloque: { x, y, w, h, color, points, alive, explodingT }
// alive: true  → colisiona y se dibuja con su sprite normal
// alive: false → no colisiona; se dibuja con la explosión mientras explodingT < EXPLOSION_DURATION
// explodingT: milisegundos transcurridos desde el impacto; null mientras alive es true
```

Reglas:

- Índice de frame: `Math.min(3, Math.floor(explodingT / (EXPLOSION_DURATION / 4)))`.
- `explodingT` avanza con `dt` en `update`. `dt` está en segundos, así que se suma `dt * 1000`.
- Un bloque con `alive === false` y `explodingT >= EXPLOSION_DURATION` no se dibuja.
- El nivel está terminado cuando ningún bloque está vivo y ninguno sigue explotando.
- La animación sigue avanzando aunque la bola aún no esté lanzada o se pierda una vida; solo se detiene fuera de la pantalla `playing`.

## Plan de implementación

1. Añadir `explodingT` a los bloques en `loadLevel` (`null`) y, al impactar, ponerlo a `0` junto a `alive = false`. Sin cambio visual todavía: el bloque sigue desapareciendo al instante. Prueba: el juego se comporta como antes.
2. En `update`, avanzar `explodingT` de los bloques que explotan antes de la lógica de la bola, incluso con la bola sin lanzar. Prueba: inspeccionar `blocks` en la consola tras un impacto y ver `explodingT` crecer.
3. En `draw`, pintar con `drawFrame(ctx, EXPLOSION_FRAMES[b.color][i], b.x, b.y, b.w, b.h)` los bloques que explotan. Prueba: al romper un bloque se ven los 4 frames y luego desaparece.
4. Retrasar el fin de nivel: sustituir la comprobación `blocks.every(!alive)` por una que exija también que no haya explosiones activas, evaluada en cada `update` de la pantalla `playing`. Prueba: romper el último bloque muestra su explosión completa antes de cargar el nivel siguiente o la Victoria.

## Criterios de aceptación

- [x] Abrir `index.html` no produce errores en la consola.
- [x] Al romper un bloque se ven 4 frames de explosión de su color en su posición y a su tamaño (64×24).
- [x] La explosión dura unos 150 ms y después el bloque deja de dibujarse.
- [x] Los puntos se suman en el momento del impacto, no al terminar la animación.
- [x] Un bloque que está explotando no desvía la bola.
- [x] Cada color de bloque usa los frames de su propio color (los 6 colores de la SPEC 01).
- [x] Al romper el último bloque de los niveles 1 y 2, la explosión se ve completa y después carga el siguiente nivel conservando puntos y vidas.
- [x] Al romper el último bloque del nivel 3, la explosión se ve completa y después aparece Victoria.
- [x] Al cargar un nivel nuevo no quedan explosiones del nivel anterior.
- [x] No se añaden archivos de código ni dependencias; `package.json` sigue sin existir.

## Decisiones

- **Sí:** el bloque deja de colisionar y puntúa al impacto. El feedback es inmediato y la animación es solo visual.
- **No:** sumar puntos al terminar la animación. Más complejo y sin beneficio claro.
- **Sí:** esperar a que termine la explosión del último bloque antes de cambiar de nivel. Se ve completa y los 150 ms no molestan al jugador.
- **No:** cambiar de nivel al instante. Cortaría la animación del último bloque, justo el más visible.
- **Sí:** escalar los frames 32×16 al tamaño del bloque 64×24 con `drawFrame`. Mantiene la coherencia visual con el sprite del bloque.
- **No:** dibujar los frames a tamaño original centrados. La explosión se vería más pequeña que el bloque.
- **Sí:** guardar `explodingT` en el propio bloque, sin una lista de explosiones aparte. Reutiliza `blocks` y se descarta solo al recargar el nivel.
- **Sí:** usar `EXPLOSION_DURATION` y `EXPLOSION_FRAMES` tal como vienen en `assets/spritesheet.js`, sin modificar el asset.
- **No:** sonido de rotura en esta spec. Se decidió dejarlo fuera; irá en una spec de sonidos.

## Riesgos

| Riesgo                                                                  | Mitigación                                                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| El último bloque se rompe y se pierde la bola durante los 150 ms        | Evaluar el fin de nivel solo si `state.screen === 'playing'`; en Game Over no se cambia de nivel.            |
| Las explosiones antiguas sobreviven al recargar el nivel                | `loadLevel` reconstruye `blocks`, por lo que se descartan.                                                   |
| `dt` limitado hace que la animación dure más de 150 ms en equipos lentos | Aceptable; la animación se mide con el mismo `dt` que el resto del juego.                                    |

## Qué **no** entra en esta spec

- Sonidos de rotura o de rebote.
- Partículas o temblor de pantalla.
- Bloques de varios golpes (`gray`).
- Pausa.

Cada uno de estos puntos, si se hace, va en su propia spec.
