const CANVAS = { w: 640, h: 480 };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const MAX_ANGLE = 60 * Math.PI / 180;  // máximo desvío respecto a la vertical

const state = {
  ballLaunched: false,  // false = bola pegada a la pala
};

const paddle = { x: 260, y: 450, w: 120, h: 14 };  // x = borde izquierdo
const ball   = { x: 0, y: 0, r: 8, vx: 0, vy: 0, speed: 320 };

// Deja la bola centrada sobre la pala, sin lanzar
function resetBall() {
  state.ballLaunched = false;
  ball.vx = 0;
  ball.vy = 0;
  ball.x = paddle.x + paddle.w / 2;
  ball.y = paddle.y - ball.r;
}

resetBall();

let lastTime = 0;

// La pala sigue al ratón en horizontal, centrada y sin salir del canvas
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scale = CANVAS.w / canvas.clientWidth;
  const mouseX = (e.clientX - rect.left - canvas.clientLeft) * scale;
  paddle.x = Math.max(0, Math.min(CANVAS.w - paddle.w, mouseX - paddle.w / 2));
});

// Un clic lanza la bola hacia arriba
canvas.addEventListener('click', () => {
  if (!state.ballLaunched) {
    state.ballLaunched = true;
    ball.vx = 0;
    ball.vy = -ball.speed;
  }
});

function update(dt) {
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
  } else if (ball.x + ball.r > CANVAS.w) {
    ball.x = CANVAS.w - ball.r;
    ball.vx = -Math.abs(ball.vx);
  }
  if (ball.y - ball.r < 0) {
    ball.y = ball.r;
    ball.vy = Math.abs(ball.vy);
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
  }

  // Provisional hasta el Paso 5 (vidas): si cae por abajo, vuelve a la pala
  if (ball.y - ball.r > CANVAS.h) {
    resetBall();
  }
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);

  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
  drawSprite(ctx, 'ball', ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);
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
