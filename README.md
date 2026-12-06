# Arkanoid

Juego de Arkanoid hecho con HTML, CSS y JavaScript puro, **cero dependencias** (sin npm, bundler ni framework).

## Cómo jugar

Abre `index.html` en el navegador, o sirve la carpeta con un servidor estático:

```bash
python3 -m http.server
```

y entra en `http://localhost:8000`.

### Controles

| Acción                     | Control                              |
| -------------------------- | ------------------------------------ |
| Mover la pala              | Ratón                                |
| Lanzar la bola             | Clic                                 |
| Elegir nivel               | Clic en los botones 1–6              |
| Pausar / reanudar          | `Esc` o `P`                          |
| Volver al inicio           | Clic en Game Over o Victoria         |

## Características

- 6 niveles con dificultad creciente: más velocidad de bola, pala más estrecha y más filas.
- Bloques de colores con distinta puntuación y bloques *gray* que requieren 2 golpes.
- 3 vidas y puntuación.
- Animación de explosión de 4 frames al romper bloques.
- Efectos de sonido de rebote y de rotura.
- Pantalla de inicio y menú de pausa con selector de nivel.

## Estructura

```
index.html      Canvas y carga de scripts
style.css       Estilos
game.js         Lógica del juego
assets/         Spritesheet y sonidos
specs/          Especificaciones de cada funcionalidad
```

## Desarrollo spec-driven

Cada funcionalidad se diseña primero como una spec en `specs/` (con las skills `/spec` y `/spec-impl` de Claude Code) y después se implementa en su propia rama `spec-NN-slug`.

| Spec | Contenido                                              |
| ---- | ------------------------------------------------------ |
| 01   | MVP jugable                                            |
| 02   | Animación de destrucción de bloques                    |
| 03   | Sonidos de rebote y de rotura                          |
| 04   | Seis niveles con dificultad creciente y bloques gray   |
| 05   | Pausa y selector de nivel                              |

Más detalle del flujo y las convenciones en [`CLAUDE.md`](CLAUDE.md).
