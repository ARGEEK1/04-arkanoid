# SPEC 03 — Sonidos de rebote y de rotura de bloque

> **Status:** Implemented
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-06
> **Objective:** El juego reproduce `ball-bounce.mp3` cuando la bola rebota en las paredes o en la pala, y `break-sound.mp3` en el instante en que la bola rompe un bloque.

## Alcance

**Dentro:**

- Sonido de rebote (`assets/sounds/ball-bounce.mp3`) al rebotar la bola en la pared izquierda, derecha, superior o en la pala.
- Sonido de rotura (`assets/sounds/break-sound.mp3`) en el momento del impacto con un bloque, a la vez que se suman los puntos y empieza la explosión (SPEC 02).
- Al romper un bloque suena **solo** el sonido de rotura, no el de rebote.
- Cada disparo usa una copia del audio (`cloneNode()`), de modo que varios sonidos pueden solaparse sin cortarse.
- Volumen fijo definido en una constante (`SOUND_VOLUME`).
- Si un sonido no carga o `play()` es rechazado, el juego sigue funcionando sin errores visibles.
- Funciona abriendo `index.html` con doble clic (objetos `Audio` con ruta relativa, sin `fetch` ni Web Audio API).
- Cambios solo en `game.js`.

**Fuera de alcance (para futuras specs):**

- Silenciar o regular el volumen (tecla, icono o ajustes).
- Música de fondo.
- Sonidos de perder una vida, Game Over, Victoria, cambio de nivel, lanzamiento de la bola o clic de inicio.
- Sonido distinto según el color del bloque o la pala.
- Web Audio API, sprites de audio o precarga con barra de progreso.
- Pausa.

## Modelo de datos

Estructuras nuevas en `game.js`; no se crean archivos ni se modifican los assets.

```js
const SOUND_VOLUME = 0.5;  // 0..1, volumen fijo de todos los efectos

// Audios base, creados una sola vez al cargar el script
const SOUNDS = {
  bounce: new Audio('assets/sounds/ball-bounce.mp3'),
  break:  new Audio('assets/sounds/break-sound.mp3'),
};

// Reproduce una copia del audio indicado ('bounce' | 'break')
function playSound(name) { /* ... */ }
```

Reglas:

- `SOUNDS.*.preload = 'auto'` para que el archivo esté descargado antes del primer uso.
- `playSound` clona el audio base, aplica `SOUND_VOLUME` y llama a `play()`. La promesa devuelta se captura con `.catch(() => {})` para no generar errores sin capturar si el navegador bloquea la reproducción.
- La ruta es relativa a la página, igual que la del spritesheet, así que `index.html` debe seguir en la raíz.
- `playSound` se invoca desde `update`, solo con la pantalla `playing`; el primer sonido ocurre siempre después del clic de lanzamiento, que cumple el requisito de gesto del usuario (SPEC 01).

## Plan de implementación

1. Añadir `SOUND_VOLUME`, `SOUNDS` y `playSound` en `game.js`, sin llamarla todavía. Prueba: abrir `index.html` sin errores en consola; ejecutar `playSound('bounce')` desde la consola tras un clic en la página produce sonido.
2. Llamar a `playSound('bounce')` en los tres rebotes de pared (izquierda/derecha y superior) dentro de `update`, solo cuando se corrige la posición y se invierte la velocidad. Prueba: la bola suena al tocar cada pared.
3. Llamar a `playSound('bounce')` en el bloque de la pala, cuando se cumple la condición de impacto. Prueba: suena al golpear la pala con el centro y con el borde.
4. Llamar a `playSound('break')` en el bloque de colisión con bloques, junto a `b.alive = false`. Prueba: al romper un bloque suena la rotura y no el rebote.
5. Verificación final con los criterios de aceptación, incluido el solapamiento de sonidos y la ausencia de errores en consola.

## Criterios de aceptación

- [x] Abrir `index.html` con doble clic no produce errores en la consola.
- [x] La bola suena (`ball-bounce.mp3`) al rebotar en la pared izquierda, en la derecha y en la superior.
- [x] La bola suena (`ball-bounce.mp3`) al rebotar en la pala.
- [x] Al romper un bloque suena `break-sound.mp3` en el momento del impacto, no al terminar la explosión.
- [x] Al romper un bloque no suena además `ball-bounce.mp3`.
- [x] No hay sonido al perder la bola por el borde inferior, ni en las pantallas de inicio, Game Over y Victoria.
- [x] Con la bola sin lanzar no se reproduce ningún sonido.
- [x] Dos eventos de sonido seguidos (p. ej. pared y bloque en pocos milisegundos) se oyen superpuestos, sin que el primero se corte.
- [x] El volumen se controla únicamente con `SOUND_VOLUME`.
- [ ] Si se renombra temporalmente un mp3, el juego sigue funcionando sin romperse (solo falta ese sonido).
- [x] No se añaden archivos de código ni dependencias; `package.json` sigue sin existir.

## Decisiones

- **Sí:** el rebote suena en paredes y pala; la rotura suena en bloques. Cada sonido tiene un significado claro.
- **No:** sonar también el rebote al romper un bloque. Se superpondrían dos sonidos en cada impacto y ensuciaría el audio.
- **Sí:** el sonido de rotura suena al impacto. Coincide con el momento en que se suman los puntos (SPEC 02: feedback inmediato).
- **No:** sonar la rotura al terminar la animación. Retrasaría 150 ms el feedback.
- **Sí:** `cloneNode()` por cada disparo. Permite solapar sonidos sin cortes y es simple.
- **No:** reiniciar con `currentTime = 0`. Corta el sonido anterior y se nota en rebotes rápidos.
- **No:** Web Audio API. Exige `fetch` y no funciona abriendo `index.html` con doble clic (decisión de la SPEC 01).
- **Sí:** volumen fijo en `SOUND_VOLUME`. Sin controles de audio en esta spec; el silenciado irá en otra.
- **No:** tecla M ni icono de mute. La tecla añade entrada de teclado (fuera de la SPEC 01) y el icono añade UI y estado nuevo.
- **Sí:** capturar el rechazo de `play()`. Un sonido bloqueado o ausente no debe romper la partida.
- **Sí:** esta spec revierte la decisión de dejar los sonidos fuera que se tomó en las SPEC 01 y 02, tal como allí se anticipaba ("irá en una spec de sonidos").

## Riesgos

| Riesgo                                                                      | Mitigación                                                                                                  |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| El navegador bloquea el audio antes del primer gesto del usuario            | El primer sonido ocurre tras el clic que lanza la bola; además `play()` se captura con `.catch`.            |
| Latencia al clonar y reproducir el audio en el primer uso                   | `preload = 'auto'` en los audios base; si se nota, se ajusta en otra spec.                                  |
| Muchos clones simultáneos en ráfagas de rebotes                             | Los audios son cortos y los clones se liberan al terminar; no se limita el número de voces en esta spec.    |
| Rebote doble de pared en una esquina (dos sonidos casi a la vez)            | Aceptable; se oyen superpuestos y representan dos rebotes reales.                                           |

## Qué **no** entra en esta spec

- Silenciar o regular el volumen.
- Música de fondo.
- Sonidos de vida perdida, Game Over, Victoria o cambio de nivel.
- Web Audio API o sprites de audio.
- Pausa.

Cada uno de estos puntos, si se hace, va en su propia spec.
