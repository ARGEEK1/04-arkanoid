# CLAUDE.md

Este archivo ofrece orientación a Claude Code (claude.ai/code) cuando trabaja con el código de este repositorio.

- Responde siempre en español en este proyecto.

## Estado del proyecto

Juego de Arkanoid con HTML, CSS y JavaScript puro, **cero dependencias** (sin npm, bundler ni framework). Está implementado y es jugable: las 5 specs de `specs/` están en estado `Implemented`. No hay `package.json`, build, lint ni tests; se abre directamente `index.html` en el navegador (o con un servidor estático, p. ej. `python3 -m http.server`).

Se juega solo con el ratón (la pala sigue al cursor; clic lanza la bola) más Esc/P para pausar. Hay 6 niveles, 3 vidas y puntuación.

## Estructura del repositorio

```
index.html          Canvas 640×480; carga assets/spritesheet.js y luego game.js
style.css           Estilos mínimos de la página
game.js             Toda la lógica del juego (un único script clásico, sin módulos)
assets/             Spritesheet, spritesheet.js y sounds/ (ver abajo)
specs/              Specs numeradas NN-slug.md + .spec-config.yml (fuente de verdad del diseño)
.agents/skills/     Skills /spec y /spec-impl (enlazadas desde .claude/skills/)
skills-lock.json    Versiones fijadas de las skills (origen Klerith/fernando-skills)
README.md           Descripción breve del proyecto
```

### `game.js` (arquitectura)

Un solo archivo con estado global y bucle `requestAnimationFrame`:

- **Estado:** `state.screen` es una máquina de pantallas `'start' | 'playing' | 'paused' | 'gameover' | 'victory'`, junto a `level`, `score`, `lives`, `ballLaunched`. Objetos `paddle` y `ball`.
- **Datos declarativos:** `LEVELS` (velocidad, ancho de pala y `layout` de 10 columnas), `POINTS`, `HITS` (gray = 2 golpes), `BLOCK`, `SOUNDS`, `LEVEL_BUTTONS`, `CONTINUE_BUTTON`.
- **Flujo:** `startGame(level)`, `nextLevel()`, `goToStart()`, `loadLevel()`, `resetBall()`; `update(dt)` → `draw()` (con `drawOverlay`, `drawButtons`, `drawHUD`) desde `loop(time)`.
- **Entrada:** `mousemove` (pala), `click` (despacha por `state.screen`), `keydown` (Esc/P). `canvasPoint(e)` convierte coordenadas de ratón a canvas; úsala siempre en vez de `clientX/Y` crudos.
- **Audio:** `playSound('bounce' | 'break')` clona el `Audio` base para poder solapar sonidos.

Al añadir una funcionalidad, extiende estas estructuras (nuevas pantallas en `state.screen`, nuevos datos como constantes) en lugar de crear archivos o dependencias nuevas, salvo que la spec lo pida.

## Assets (`assets/`)

- `spritesheet-breakout.png` + `spritesheet.js`: `spritesheet.js` es un script clásico que define globals: `SPRITES` (paddle, ball, bloques por color), `EXPLOSION_FRAMES` (4 frames por color), `EXPLOSION_DURATION`, y las funciones `loadSpritesheet(cb)`, `drawSprite(ctx, name, x, y, w, h)` (usa `'block_<color>'` para bloques) y `drawFrame(ctx, frame, ...)`. Se carga con `<script>` antes de `game.js` y hay que llamar a `loadSpritesheet` antes de dibujar. La ruta de la imagen es relativa a la página, así que `index.html` debe estar en la raíz.
- Los frames de explosión `gray` reutilizan los de `red`.
- `sounds/ball-bounce.mp3` (rebote en paredes y pala) y `sounds/break-sound.mp3` (rotura de bloque).

## Flujo de trabajo spec-driven

Todo cambio de funcionalidad pasa por una spec en `specs/`. Las specs son la fuente de verdad del *qué* y el *porqué*; el código es el *cómo*.

### Skills

Las skills `/spec` y `/spec-impl` (en `.agents/skills/`, enlazadas desde `.claude/skills/`) son de invocación manual (`disable-model-invocation`):

1. `/spec <descripción>` diseña la spec con preguntas guiadas y la guarda en `specs/NN-slug.md` (plantilla en `.agents/skills/spec/template.md`).
2. `/spec-impl NN-slug` exige que la spec esté en estado **Aprobada**, crea la rama `spec-NN-slug` e implementa paso a paso, pausando para revisar diffs. Si el árbol de trabajo tiene cambios sin confirmar, se detiene y pregunta.

Configuración en `specs/.spec-config.yml`: `AutoCreateBranch: true` (crea la rama sin preguntar) y `AutoCommitSteps: false` (no hace commits por paso; si se activa, commitea cada paso como `spec-NN-step-MM`).

### Formato de una spec

Nombre `NN-slug.md` (numeración correlativa; hoy 01–05). Cabecera en blockquote con `Status`, `Depends on`, `Date` y `Objective` (una sola frase). Estados válidos: `Draft` → `In review` → `Approved` → `Implemented` (u `Obsolete`). **Solo un humano cambia una spec a `Approved`**; el agente nunca la aprueba por sí mismo. Al terminar la implementación, la spec pasa a `Implemented` y se marcan sus criterios de aceptación.

Secciones habituales: Alcance (**Dentro** / **Fuera de alcance**, ambos obligatorios), Modelo de datos, Plan de implementación (pasos pequeños, cada uno con su "Prueba"), Criterios de aceptación (checklist `- [ ]`/`- [x]`), Decisiones (Sí/No con motivo), Riesgos (tabla riesgo/mitigación) y "Qué no entra en esta spec".

### Specs existentes

| Spec | Contenido |
| ---- | --------- |
| 01 | MVP jugable: ratón, 3 vidas, puntuación, niveles |
| 02 | Animación de explosión de 4 frames al romper bloques |
| 03 | Sonidos de rebote y de rotura |
| 04 | 6 niveles con dificultad creciente y bloques gray (2 golpes) |
| 05 | Pausa (Esc/P) y selector de nivel en inicio y pausa |

### Reglas al trabajar en este repo

- Antes de tocar comportamiento, lee las specs relacionadas (`Depends on`) y respeta sus decisiones y exclusiones; una spec posterior puede revertir una exclusión anterior (la 05 revierte la exclusión de pausa/teclado de las 01–03).
- No implementes lo que una spec marca como "Fuera de alcance"; propón una spec nueva con `/spec`.
- Cada feature va en su rama `spec-NN-slug`; no commitear en `main` directamente ni confirmar cambios sin que el usuario lo pida.
- Mantén cero dependencias y sin archivos de código nuevos salvo que la spec lo indique.
