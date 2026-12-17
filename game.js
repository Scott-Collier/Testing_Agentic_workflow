'use strict';

// Gameplay tuning constants; the canvas dimensions match the HTML canvas.
const CANVAS_WIDTH = 480;
const CANVAS_HEIGHT = 640;
const WINNING_SCORE = 7;
const PADDLE_MARGIN = 20;

// Central game state; later phases will populate gameplay and input behavior.
const state = {
  mode: 'menu',
  canvas: { width: CANVAS_WIDTH, height: CANVAS_HEIGHT },
  player: { x: 0, y: 0, width: 90, height: 14, speed: 420, score: 0 },
  ai: {
    x: 0,
    y: 0,
    width: 90,
    height: 14,
    speed: 320,
    reactionDeadzone: 12,
    score: 0,
  },
  ball: {
    x: 0,
    y: 0,
    radius: 8,
    vx: 0,
    vy: 0,
    baseSpeed: 320,
    maxSpeed: 640,
  },
  keys: { ArrowLeft: false, ArrowRight: false },
  winningScore: WINNING_SCORE,
};

let ctx = null;
let lastTime = null;

// Find and size the court before starting the animation loop.
function init() {
  const canvas = document.getElementById('game-canvas');

  if (!canvas) {
    console.error('Unable to initialize Pong: #game-canvas was not found.');
    return;
  }

  ctx = canvas.getContext('2d');

  if (!ctx) {
    console.error('Unable to initialize Pong: 2D canvas context is unavailable.');
    return;
  }

  canvas.width = state.canvas.width;
  canvas.height = state.canvas.height;

  // Center each paddle horizontally and place it the same margin from its edge.
  state.ai.x = (state.canvas.width - state.ai.width) / 2;
  state.ai.y = PADDLE_MARGIN;
  state.player.x = (state.canvas.width - state.player.width) / 2;
  state.player.y = state.canvas.height - PADDLE_MARGIN - state.player.height;

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  // Clear held keys when the page loses focus so the paddle cannot get stuck moving.
  window.addEventListener('blur', () => {
    state.keys.ArrowLeft = false;
    state.keys.ArrowRight = false;
  });

  requestAnimationFrame(gameLoop);
}

// Track movement keys and prevent their default page-scrolling behavior.
function handleKeyDown(event) {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    state.keys[event.key] = true;
  }
}

function handleKeyUp(event) {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    state.keys[event.key] = false;
  }
}

// Advance the game and render each frame, limiting large tab-switch time jumps.
function gameLoop(timestamp) {
  const dt = lastTime === null
    ? 0
    : Math.min((timestamp - lastTime) / 1000, 0.05);

  lastTime = timestamp;
  update(dt);
  render(ctx);
  requestAnimationFrame(gameLoop);
}

// Gameplay updates will be added in later plan items.
function update(dt) {
  updatePlayer(dt);
  updateAi(dt);
}

// Move the paddle by elapsed time, then keep the entire paddle within the court.
function updatePlayer(dt) {
  if (state.keys.ArrowLeft) {
    state.player.x -= state.player.speed * dt;
  }
  if (state.keys.ArrowRight) {
    state.player.x += state.player.speed * dt;
  }

  state.player.x = Math.max(
    0,
    Math.min(state.player.x, state.canvas.width - state.player.width),
  );
}

// Track the ball only outside the deadzone, with a frame step capped to avoid overshooting.
function updateAi(dt) {
  const aiCenter = state.ai.x + state.ai.width / 2;
  const diff = state.ball.x - aiCenter;

  if (Math.abs(diff) > state.ai.reactionDeadzone) {
    const step = Math.min(Math.abs(diff), state.ai.speed * dt);
    state.ai.x += Math.sign(diff) * step;
  }

  state.ai.x = Math.max(
    0,
    Math.min(state.ai.x, state.canvas.width - state.ai.width),
  );
}

// Draw a black court with a dashed horizontal center line.
function render(context) {
  context.fillStyle = '#000';
  context.fillRect(0, 0, state.canvas.width, state.canvas.height);

  context.beginPath();
  context.setLineDash([8, 8]);
  context.strokeStyle = '#444';
  context.lineWidth = 2;
  context.moveTo(0, state.canvas.height / 2);
  context.lineTo(state.canvas.width, state.canvas.height / 2);
  context.stroke();
  context.setLineDash([]);

  // Draw solid paddles after the court markings for crisp, high-contrast shapes.
  context.fillStyle = '#f5f5f5';
  context.fillRect(state.ai.x, state.ai.y, state.ai.width, state.ai.height);
  context.fillRect(
    state.player.x,
    state.player.y,
    state.player.width,
    state.player.height,
  );
}

init();
