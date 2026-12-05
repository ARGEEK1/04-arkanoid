const CANVAS = { w: 640, h: 480 };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let lastTime = 0;

function update(dt) {
  // La lógica del juego se añade en los pasos siguientes.
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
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
