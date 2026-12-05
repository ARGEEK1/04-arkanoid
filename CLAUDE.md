# CLAUDE.md

Este archivo ofrece orientación a Claude Code (claude.ai/code) cuando trabaja con el código de este repositorio.

- Responde siempre en español en este proyecto.

## Estado del proyecto

Juego de Arkanoid con HTML, CSS y JavaScript puro, **cero dependencias** (sin npm, bundler ni framework). Todavía no está implementado: solo existen los assets y el flujo de specs. No hay `index.html`, `package.json`, build, lint ni tests; el juego debe poder abrirse directamente en el navegador (o con un servidor estático simple, p. ej. `python3 -m http.server`, necesario si se usa `fetch`/audio por rutas).

## Assets existentes (`assets/`)

- `spritesheet-breakout.png` + `spritesheet.js`: `spritesheet.js` es un script clásico (sin módulos) que define globals: `SPRITES` (paddle, ball, bloques por color), `EXPLOSION_FRAMES` (4 frames por color), `EXPLOSION_DURATION`, y las funciones `loadSpritesheet(cb)`, `drawSprite(ctx, name, x, y, w, h)` (usa `'block_<color>'` para bloques) y `drawFrame(ctx, frame, ...)`. Hay que cargarlo con `<script>` antes del código del juego y llamar a `loadSpritesheet` antes de dibujar. La ruta de la imagen es relativa a la página (`assets/spritesheet-breakout.png`), así que `index.html` debe estar en la raíz.
- Los frames de explosión `gray` reutilizan los de `red`.
- `sounds/ball-bounce.mp3`, `sounds/break-sound.mp3`: efectos de rebote y de rotura de bloque.

## Flujo de trabajo por specs

Las skills `/spec` y `/spec-impl` (en `.agents/skills/`, enlazadas simbólicamente desde `.claude/skills/`; versiones fijadas en `skills-lock.json`, origen `Klerith/fernando-skills`) siguen un método spec-driven:

1. `/spec <descripción>` diseña la spec con preguntas guiadas y la guarda en `specs/` (carpeta aún inexistente, numerada `NN-nombre`).
2. `/spec-impl NN-nombre` exige que la spec esté en estado "Aprobada", crea una rama git con el nombre de la spec e implementa paso a paso, pausando para revisar diffs.

Ambas son de invocación manual (`disable-model-invocation`). El directorio aún no es un repositorio git; `/spec-impl` necesita que se ejecute `git init` antes.
