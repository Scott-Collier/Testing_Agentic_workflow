'use strict';

// Gameplay tuning constants; the canvas dimensions match the HTML canvas.
const CANVAS_WIDTH = 480;
const CANVAS_HEIGHT = 640;
const WINNING_SCORE = 7;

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
  requestAnimationFrame(gameLoop);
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
  void dt;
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
}

init();
