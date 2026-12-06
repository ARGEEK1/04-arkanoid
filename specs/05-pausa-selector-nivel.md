# SPEC 05 — Pausa y selector de nivel

> **Status:** Implemented
> **Depends on:** SPEC 01, SPEC 04
> **Date:** 2026-12-06
> **Objective:** El jugador puede pausar con Esc o P y elegir con el ratón cualquiera de los 6 niveles desde la pantalla de inicio o desde el menú de pausa.

## Alcance

**Dentro:**

- Pantalla de inicio con 6 botones de nivel (1–6) dibujados en el canvas; un clic en un botón empieza la partida en ese nivel.
- Elegir el nivel N empieza con 3 vidas y 0 puntos, y la partida avanza N → 6 hasta Victoria.
- Todos los niveles están disponibles desde el principio.
- Tecla Esc o P durante la partida: pausa. La misma tecla, en pausa, reanuda.
- Menú de pausa: título "PAUSA", botón "Continuar" y los 6 botones de nivel.
- En pausa el juego se congela por completo: bola, explosiones y pala (la pala no sigue al ratón).
- Clic en Game Over o Victoria: vuelve a la pantalla de inicio con el selector.
- Cambios solo en `game.js`.

**Fuera de alcance (para futuras specs):**

- Pausa automática al perder el foco de la ventana.
- Teclas 1–6 para elegir nivel, u otros controles de teclado (mover la pala con flechas).
- Niveles bloqueados o progreso guardado en `localStorage`.
- Botón "Salir al inicio" en la pausa.
- Opciones de sonido en el menú de pausa.

## Modelo de datos

```js
// Pantallas: se añade 'paused'
// state.screen: 'start' | 'playing' | 'paused' | 'gameover' | 'victory'

// Botones dibujados en el canvas; rectángulos en coordenadas del canvas
// { x, y, w, h, label, level }  → level: 1..6, o null para "Continuar"
const LEVEL_BUTTONS = [ /* 6 botones en una fila centrada */ ];
const CONTINUE_BUTTON = { /* x, y, w, h, label: 'Continuar', level: null */ };

// Convierte un evento de ratón a coordenadas del canvas (reutilizado por mousemove y click)
function canvasPoint(e) { /* ... */ }

// Empieza una partida en el nivel indicado: 3 vidas, 0 puntos
function startGame(level) { /* ... */ }
```

Reglas:

- Esc o P solo tienen efecto en `playing` (pasa a `paused`) y en `paused` (vuelve a `playing`).
- En `paused`, `update` no hace nada (ya ocurre con `state.screen !== 'playing'`) y `mousemove` no mueve la pala.
- En `paused`, un clic solo se atiende sobre un botón; fuera de los botones no hace nada (no lanza la bola).
- Al reanudar, la bola conserva posición y velocidad; si estaba sin lanzar, sigue sin lanzar.
- Al volver de la pausa, `lastTime` no genera un salto: `dt` ya está limitado a 1/30 s.
- El nivel jugándose se resalta en el menú de pausa.

## Plan de implementación

1. Extraer `canvasPoint(e)` del `mousemove` actual y cambiar `startGame()` a `startGame(level)`. El clic de inicio sigue llamando a `startGame(1)`. Prueba: el juego se comporta igual que antes.
2. Definir `LEVEL_BUTTONS` y dibujarlos en la pantalla de inicio. El clic en un botón llama a `startGame(n)`. Game Over y Victoria pasan a la pantalla de inicio al hacer clic. Prueba: elegir el nivel 4 empieza en el 4 con 3 vidas y 0 puntos.
3. Añadir `keydown` para Esc/P que alterna `playing` ↔ `paused`, dibujar el overlay "PAUSA" e ignorar `mousemove` en pausa. Prueba: Esc congela la partida y la reanuda donde estaba.
4. Añadir al menú de pausa `CONTINUE_BUTTON` y `LEVEL_BUTTONS`, con el nivel actual resaltado. Prueba: "Continuar" reanuda y un botón de nivel empieza ese nivel con 3 vidas y 0 puntos.

## Criterios de aceptación

- [x] Abrir `index.html` no produce errores en la consola.
- [x] La pantalla de inicio muestra 6 botones de nivel.
- [x] Clic en el botón N empieza el nivel N con 3 vidas y 0 puntos.
- [x] Clic fuera de los botones en la pantalla de inicio no empieza la partida.
- [x] Empezando en el nivel N, al completarlo se pasa al N+1, y tras el 6 aparece Victoria.
- [x] Esc o P durante la partida la pausan: bola, explosiones y pala dejan de moverse.
- [x] En pausa, Esc o P reanudan con la bola en la misma posición y velocidad.
- [x] En pausa, un clic fuera de los botones no lanza la bola.
- [x] El menú de pausa muestra "Continuar" y los 6 niveles, con el actual resaltado.
- [x] "Continuar" reanuda la partida.
- [x] Elegir un nivel en la pausa empieza ese nivel con 3 vidas y 0 puntos.
- [x] Esc o P no hacen nada en inicio, Game Over o Victoria.
- [x] Clic en Game Over o Victoria lleva a la pantalla de inicio con el selector.
- [x] No se añaden archivos de código ni dependencias; `package.json` sigue sin existir.

## Decisiones

- **Sí:** selector en inicio y en pausa, según lo pedido.
- **Sí:** Esc o P para pausar. Primera entrada de teclado del juego; no interfiere con el clic de lanzar.
- **No:** botón de pausa en el HUD. Habría que distinguir su clic del de lanzar la bola.
- **Sí:** botones clicables para elegir nivel. Coherente con el control por ratón (SPEC 01).
- **No:** teclas 1–6. Se descartan para mantener un único modo de selección.
- **Sí:** elegir el nivel N reinicia con 3 vidas y 0 puntos y avanza N → 6. Cada partida es comparable empiece donde empiece.
- **No:** conservar puntos y vidas al cambiar de nivel desde la pausa. Permitiría acumular puntos saltando niveles.
- **Sí:** todos los niveles disponibles sin desbloqueo. Sin persistencia en esta spec.
- **Sí:** Game Over y Victoria vuelven a la pantalla de inicio. El jugador elige de nuevo el nivel.
- **Sí:** esta spec revierte la exclusión de la pausa y del teclado de las SPEC 01–03.

## Riesgos

| Riesgo                                                             | Mitigación                                                                   |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Esc saca al navegador de pantalla completa además de pausar        | Aceptable; P sirve como alternativa.                                         |
| El clic de un botón se interpreta además como lanzamiento de bola  | El manejador de clic decide por `state.screen` y sale tras atender el botón. |
| Coordenadas del clic erróneas si el canvas está escalado por CSS   | `canvasPoint(e)` reutiliza la conversión que ya usa `mousemove`.             |
| El texto de los botones no se ve con fuentes del sistema distintas | Se usa `monospace`, igual que el HUD.                                        |

## Qué **no** entra en esta spec

- Pausa automática al perder el foco.
- Teclas 1–6 o movimiento con teclado.
- Niveles bloqueados o progreso guardado.
- Botón "Salir al inicio".
- Opciones de sonido.

Cada uno de estos puntos, si se hace, va en su propia spec.
