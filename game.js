const CANVAS = { w: 640, h: 480 };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const paddle = { x: 260, y: 450, w: 120, h: 14 };  // x = borde izquierdo

let lastTime = 0;

// La pala sigue al ratón en horizontal, centrada y sin salir del canvas
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scale = CANVAS.w / canvas.clientWidth;
  const mouseX = (e.clientX - rect.left - canvas.clientLeft) * scale;
  paddle.x = Math.max(0, Math.min(CANVAS.w - paddle.w, mouseX - paddle.w / 2));
});

function update(dt) {
  // La lógica del juego se añade en los pasos siguientes.
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);

  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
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
