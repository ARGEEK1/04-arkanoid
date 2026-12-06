const CANVAS = { w: 640, h: 480 };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const MAX_ANGLE = 60 * Math.PI / 180;  // máximo desvío respecto a la vertical

const state = {
  screen: 'start',      // 'start' | 'playing' | 'paused' | 'gameover' | 'victory'
  level: 1,             // 1..6
  score: 0,
  lives: 3,
  ballLaunched: false,  // false = bola pegada a la pala
};

const paddle = { x: 260, y: 450, w: 120, h: 14 };  // x = borde izquierdo
const ball   = { x: 0, y: 0, r: 8, vx: 0, vy: 0, speed: 320 };

// Puntos por color
const POINTS = { red: 70, yellow: 60, cyan: 50, magenta: 40, hotpink: 30, green: 20, gray: 100 };
const HITS   = { gray: 2 };  // golpes necesarios; los colores ausentes valen 1

const BLOCK = { w: 64, h: 24, offsetY: 60 };

const SOUND_VOLUME = 0.5;  // 0..1, volumen fijo de todos los efectos

// Audios base, creados una sola vez al cargar el script
const SOUNDS = {
  bounce: new Audio('assets/sounds/ball-bounce.mp3'),
  break:  new Audio('assets/sounds/break-sound.mp3'),
};
for (const s of Object.values(SOUNDS)) s.preload = 'auto';

// Reproduce una copia del audio indicado ('bounce' | 'break'), para poder solapar sonidos
function playSound(name) {
  const sound = SOUNDS[name].cloneNode();
  sound.volume = SOUND_VOLUME;
  sound.play().catch(() => {});
}

// Un nivel: { speed, paddleW, layout }
// layout: matriz de 10 columnas; cada celda es una clave de color o null
const LEVELS = [
  // Nivel 1: franjas completas por color
  { speed: 320, paddleW: 120, layout: [
    ['red',     'red',     'red',     'red',     'red',     'red',     'red',     'red',     'red',     'red'],
    ['yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow'],
    ['cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan'],
    ['magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta'],
    ['hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink'],
    ['green',   'green',   'green',   'green',   'green',   'green',   'green',   'green',   'green',   'green'],
  ] },
  // Nivel 2: tablero de ajedrez
  { speed: 350, paddleW: 112, layout: [
    ['red',     null,      'red',     null,      'red',     null,      'red',     null,      'red',     null],
    [null,      'yellow',  null,      'yellow',  null,      'yellow',  null,      'yellow',  null,      'yellow'],
    ['cyan',    null,      'cyan',    null,      'cyan',    null,      'cyan',    null,      'cyan',    null],
    [null,      'magenta', null,      'magenta', null,      'magenta', null,      'magenta', null,      'magenta'],
    ['hotpink', null,      'hotpink', null,      'hotpink', null,      'hotpink', null,      'hotpink', null],
    [null,      'green',   null,      'green',   null,      'green',   null,      'green',   null,      'green'],
  ] },
  // Nivel 3: pirámide invertida
  { speed: 385, paddleW: 104, layout: [
    ['red',     'red',     'red',     'red',     'red',     'red',     'red',     'red',     'red',     'red'],
    ['yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow'],
    [null,      'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    null],
    [null,      'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', null],
    [null,      null,      'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', null,      null],
    [null,      null,      null,      'green',   'green',   'green',   'green',   null,      null,      null],
    [null,      null,      null,      null,      'red',     'red',     null,      null,      null,      null],
  ] },
  // Nivel 4: diamante con núcleo gray
  { speed: 420, paddleW: 96, layout: [
    [null,      null,      null,      null,      'red',     'red',     null,      null,      null,      null],
    [null,      null,      null,      'yellow',  'yellow',  'yellow',  'yellow',  null,      null,      null],
    [null,      null,      'cyan',    'cyan',    'gray',    'gray',    'cyan',    'cyan',    null,      null],
    [null,      'magenta', 'magenta', 'magenta', 'gray',    'gray',    'magenta', 'magenta', 'magenta', null],
    [null,      null,      'cyan',    'cyan',    'gray',    'gray',    'cyan',    'cyan',    null,      null],
    [null,      null,      null,      'yellow',  'yellow',  'yellow',  'yellow',  null,      null,      null],
    [null,      null,      null,      null,      'red',     'red',     null,      null,      null,      null],
  ] },
  // Nivel 5: columnas separadas por muros gray
  { speed: 460, paddleW: 88, layout: [
    ['cyan',    'cyan',    'cyan',    'gray',    'yellow',  'yellow',  'gray',    'hotpink', 'hotpink', 'hotpink'],
    ['cyan',    'cyan',    'cyan',    'gray',    'yellow',  'yellow',  'gray',    'hotpink', 'hotpink', 'hotpink'],
    ['cyan',    'cyan',    'cyan',    'gray',    'yellow',  'yellow',  'gray',    'hotpink', 'hotpink', 'hotpink'],
    ['cyan',    'cyan',    'cyan',    'gray',    'yellow',  'yellow',  'gray',    'hotpink', 'hotpink', 'hotpink'],
    ['cyan',    'cyan',    'cyan',    'gray',    'yellow',  'yellow',  'gray',    'hotpink', 'hotpink', 'hotpink'],
    ['cyan',    'cyan',    'cyan',    'gray',    'yellow',  'yellow',  'gray',    'hotpink', 'hotpink', 'hotpink'],
    ['cyan',    'cyan',    'cyan',    'gray',    'yellow',  'yellow',  'gray',    'hotpink', 'hotpink', 'hotpink'],
    ['cyan',    'cyan',    'cyan',    'gray',    'yellow',  'yellow',  'gray',    'hotpink', 'hotpink', 'hotpink'],
  ] },
  // Nivel 6: fortaleza con marco gray
  { speed: 500, paddleW: 80, layout: [
    ['gray',    'gray',    'gray',    'gray',    'gray',    'gray',    'gray',    'gray',    'gray',    'gray'],
    ['gray',    'red',     'red',     'red',     'red',     'red',     'red',     'red',     'red',     'gray'],
    ['gray',    'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'yellow',  'gray'],
    ['gray',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'cyan',    'gray'],
    ['gray',    'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'magenta', 'gray'],
    ['gray',    'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'hotpink', 'gray'],
    ['gray',    'green',   'green',   'green',   'green',   'green',   'green',   'green',   'green',   'gray'],
    ['gray',    'gray',    'gray',    'gray',    'red',     'red',     'gray',    'gray',    'gray',    'gray'],
  ] },
];

// Un bloque: { x, y, w, h, color, points, hits, alive, explodingT }
// hits: golpes que le quedan; al llegar a 0 el bloque se rompe
// explodingT: ms desde el impacto; null mientras alive es true
let blocks = [];

// Carga el nivel indicado (1..6): fija velocidad de la bola y ancho de la pala,
// y crea los bloques a partir de su matriz
function loadLevel(level) {
  const cfg = LEVELS[level - 1];
  ball.speed = cfg.speed;
  const center = paddle.x + paddle.w / 2;
  paddle.w = cfg.paddleW;
  paddle.x = Math.max(0, Math.min(CANVAS.w - paddle.w, center - paddle.w / 2));

  blocks = [];
  cfg.layout.forEach((row, r) => {
    row.forEach((color, c) => {
      if (!color) return;
      blocks.push({
        x: c * BLOCK.w,
        y: BLOCK.offsetY + r * BLOCK.h,
        w: BLOCK.w,
        h: BLOCK.h,
        color,
        points: POINTS[color],
        hits: HITS[color] || 1,
        alive: true,
        explodingT: null,
      });
    });
  });
}

// Deja la bola centrada sobre la pala, sin lanzar
function resetBall() {
  state.ballLaunched = false;
  ball.vx = 0;
  ball.vy = 0;
  ball.x = paddle.x + paddle.w / 2;
  ball.y = paddle.y - ball.r;
}

// Pasa al siguiente nivel conservando puntos y vidas, o muestra Victoria tras el último
function nextLevel() {
  if (state.level >= LEVELS.length) {
    state.screen = 'victory';
    return;
  }
  state.level++;
  loadLevel(state.level);
  resetBall();
}

// Empieza una partida en el nivel indicado: 3 vidas y 0 puntos
function startGame(level) {
  state.screen = 'playing';
  state.level = level;
  state.score = 0;
  state.lives = 3;
  loadLevel(state.level);
  resetBall();
}

loadLevel(state.level);
resetBall();

// Vuelve a la pantalla de inicio con el nivel 1 cargado de fondo
function goToStart() {
  state.screen = 'start';
  state.level = 1;
  loadLevel(1);
  resetBall();
}

// Botones de nivel dibujados en el canvas: { x, y, w, h, label, level }
// Una fila centrada, uno por nivel
const LEVEL_BUTTON = { w: 60, h: 44, gap: 14, y: 300 };
const LEVEL_BUTTONS = LEVELS.map((_, i) => {
  const rowW = LEVELS.length * LEVEL_BUTTON.w + (LEVELS.length - 1) * LEVEL_BUTTON.gap;
  return {
    x: (CANVAS.w - rowW) / 2 + i * (LEVEL_BUTTON.w + LEVEL_BUTTON.gap),
    y: LEVEL_BUTTON.y,
    w: LEVEL_BUTTON.w,
    h: LEVEL_BUTTON.h,
    label: String(i + 1),
    level: i + 1,
  };
});

// Botón "Continuar" del menú de pausa (level: null)
const CONTINUE_BUTTON = { x: 220, y: 370, w: 200, h: 44, label: 'Continuar', level: null };

// Devuelve el botón de la lista bajo el punto, o undefined
function buttonAt(buttons, p) {
  return buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
}

let lastTime = 0;

// Convierte un evento de ratón a coordenadas del canvas (corrige borde y escalado CSS)
function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left - canvas.clientLeft) * (CANVAS.w / canvas.clientWidth),
    y: (e.clientY - rect.top - canvas.clientTop) * (CANVAS.h / canvas.clientHeight),
  };
}

// La pala sigue al ratón en horizontal, centrada y sin salir del canvas
canvas.addEventListener('mousemove', (e) => {
  if (state.screen === 'paused') return;  // en pausa la pala no se mueve
  const mouseX = canvasPoint(e).x;
  paddle.x = Math.max(0, Math.min(CANVAS.w - paddle.w, mouseX - paddle.w / 2));
});

// Esc o P: pausan la partida y, en pausa, la reanudan; no hacen nada en otras pantallas
document.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.key !== 'Escape' && e.key !== 'p' && e.key !== 'P') return;
  if (state.screen === 'playing') {
    state.screen = 'paused';
  } else if (state.screen === 'paused') {
    state.screen = 'playing';
  }
});

// Clic: elige nivel en el inicio, vuelve al inicio tras Game Over/Victoria,
// o lanza la bola hacia arriba
canvas.addEventListener('click', (e) => {
  if (state.screen === 'start') {
    const btn = buttonAt(LEVEL_BUTTONS, canvasPoint(e));
    if (btn) startGame(btn.level);
  } else if (state.screen === 'paused') {
    // En pausa solo se atienden los botones; fuera de ellos no pasa nada
    const btn = buttonAt([CONTINUE_BUTTON, ...LEVEL_BUTTONS], canvasPoint(e));
    if (!btn) return;
    if (btn.level === null) state.screen = 'playing';
    else startGame(btn.level);
  } else if (state.screen === 'gameover' || state.screen === 'victory') {
    goToStart();
  } else if (state.screen === 'playing' && !state.ballLaunched) {
    state.ballLaunched = true;
    ball.vx = 0;
    ball.vy = -ball.speed;
  }
});

function update(dt) {
  if (state.screen !== 'playing') return;

  // Explosiones: avanzan aunque la bola no esté lanzada
  for (const b of blocks) {
    if (!b.alive && b.explodingT !== null && b.explodingT < EXPLOSION_DURATION) {
      b.explodingT += dt * 1000;
    }
  }

  // Fin de nivel: sin bloques vivos ni explosiones activas
  if (blocks.every((b) => !b.alive && b.explodingT >= EXPLOSION_DURATION)) {
    nextLevel();
    return;
  }

  if (!state.ballLaunched) {
    ball.x = paddle.x + paddle.w / 2;
    ball.y = paddle.y - ball.r;
    return;
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // Paredes izquierda, derecha y superior
  if (ball.x - ball.r < 0) {
    ball.x = ball.r;
    ball.vx = Math.abs(ball.vx);
    playSound('bounce');
  } else if (ball.x + ball.r > CANVAS.w) {
    ball.x = CANVAS.w - ball.r;
    ball.vx = -Math.abs(ball.vx);
    playSound('bounce');
  }
  if (ball.y - ball.r < 0) {
    ball.y = ball.r;
    ball.vy = Math.abs(ball.vy);
    playSound('bounce');
  }

  // Pala: el ángulo depende del punto de impacto (centro ≈ vertical, bordes ±60°)
  if (
    ball.vy > 0 &&
    ball.y + ball.r >= paddle.y &&
    ball.y - ball.r <= paddle.y + paddle.h &&
    ball.x >= paddle.x - ball.r &&
    ball.x <= paddle.x + paddle.w + ball.r
  ) {
    const hit = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
    const angle = Math.max(-1, Math.min(1, hit)) * MAX_ANGLE;
    ball.vx = ball.speed * Math.sin(angle);
    ball.vy = -ball.speed * Math.cos(angle);
    ball.y = paddle.y - ball.r;
    playSound('bounce');
  }

  // Bloques: se elimina el primero golpeado y se invierte vx o vy
  // según el eje de menor penetración
  for (const b of blocks) {
    if (!b.alive) continue;
    const nearX = Math.max(b.x, Math.min(ball.x, b.x + b.w));
    const nearY = Math.max(b.y, Math.min(ball.y, b.y + b.h));
    const dx = ball.x - nearX;
    const dy = ball.y - nearY;
    if (dx * dx + dy * dy >= ball.r * ball.r) continue;

    b.hits--;
    if (b.hits > 0) {
      // Golpe que no rompe el bloque: rebota sin puntuar
      playSound('bounce');
    } else {
      b.alive = false;
      b.explodingT = 0;
      state.score += b.points;
      playSound('break');
    }

    const overlapX = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r));
    const overlapY = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
    if (overlapX < overlapY) {
      ball.vx = ball.x < b.x + b.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx);
    } else {
      ball.vy = ball.y < b.y + b.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
    }
    break;
  }

  // Al cruzar el borde inferior se pierde una vida y la bola vuelve a la pala
  if (ball.y - ball.r > CANVAS.h) {
    state.lives = Math.max(0, state.lives - 1);
    if (state.lives === 0) {
      state.screen = 'gameover';
    }
    resetBall();
  }
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);

  for (const b of blocks) {
    if (b.alive) {
      // Bloque de varios golpes ya dañado: semitransparente
      const damaged = b.hits < (HITS[b.color] || 1);
      if (damaged) {
        ctx.save();
        ctx.globalAlpha = 0.5;
      }
      drawSprite(ctx, 'block_' + b.color, b.x, b.y, b.w, b.h);
      if (damaged) ctx.restore();
    } else if (b.explodingT !== null && b.explodingT < EXPLOSION_DURATION) {
      const i = Math.min(3, Math.floor(b.explodingT / (EXPLOSION_DURATION / 4)));
      drawFrame(ctx, EXPLOSION_FRAMES[b.color][i], b.x, b.y, b.w, b.h);
    }
  }

  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
  drawSprite(ctx, 'ball', ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);

  if (state.screen === 'start') {
    drawOverlay('ARKANOID', 'Elige un nivel');
    drawButtons(LEVEL_BUTTONS);
  } else if (state.screen === 'gameover') {
    drawOverlay('GAME OVER', 'Puntuación final: ' + state.score, 'Haz clic para volver al inicio');
  } else if (state.screen === 'victory') {
    drawOverlay('¡VICTORIA!', 'Puntuación final: ' + state.score, 'Haz clic para volver al inicio');
  } else if (state.screen === 'paused') {
    drawHUD();
    drawOverlay('PAUSA', 'Elegir un nivel reinicia la partida');
    drawButtons(LEVEL_BUTTONS, state.level);
    drawButtons([CONTINUE_BUTTON]);
  } else {
    drawHUD();
  }
}

// Capa semitransparente con un título y hasta dos líneas de texto
function drawOverlay(title, line1, line2) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 48px monospace';
  ctx.fillText(title, CANVAS.w / 2, CANVAS.h / 2 - 40);
  ctx.font = '20px monospace';
  ctx.fillText(line1, CANVAS.w / 2, CANVAS.h / 2 + 10);
  if (line2) ctx.fillText(line2, CANVAS.w / 2, CANVAS.h / 2 + 45);
}

// Dibuja una lista de botones (rectángulo con borde y etiqueta centrada)
// El botón cuyo level coincide con activeLevel se resalta
function drawButtons(buttons, activeLevel) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px monospace';
  for (const b of buttons) {
    const active = b.level !== null && b.level === activeLevel;
    ctx.fillStyle = active ? '#fff' : 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = active ? '#1a1a2e' : '#fff';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
  }
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '16px monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Puntos: ' + state.score, 10, 20);
  ctx.textAlign = 'center';
  ctx.fillText('Nivel: ' + state.level, CANVAS.w / 2, 20);

  // Vidas: una pelota por cada vida disponible, alineadas a la derecha
  const size = 16, gap = 6;
  for (let i = 0; i < state.lives; i++) {
    const x = CANVAS.w - 10 - size - i * (size + gap);
    drawSprite(ctx, 'ball', x, 20 - size / 2, size, size);
  }
}

function loop(time) {
  // dt en segundos, limitado a 1/30 s para evitar saltos grandes
  const dt = Math.min((time - lastTime) / 1000, 1 / 30);
  lastTime = time;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

// No se inicia el bucle hasta que el spritesheet esté cargado
loadSpritesheet(() => {
  requestAnimationFrame((time) => {
    lastTime = time;
    requestAnimationFrame(loop);
  });
});
