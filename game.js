'use strict';

// Gameplay tuning constants; the canvas dimensions match the HTML canvas.
const CANVAS_WIDTH = 480;
const CANVAS_HEIGHT = 640;
const WINNING_SCORE = 7;
const BASE_PADDLE_WIDTH = 90;
const MIN_PADDLE_WIDTH = 40;
const PADDLE_WIDTH_STEP = 10;
const BASE_BALL_SPEED = 320;
const BALL_SPEED_LEVEL_STEP = 40;
const BASE_AI_SPEED = 300;
const AI_SPEED_LEVEL_STEP = 35;
const PADDLE_MARGIN = 20;
const MAX_BOUNCE_ANGLE = Math.PI / 3;
const BALL_SPEED_INCREMENT = 20;
const HIGH_SCORE_KEY = 'vanilla_pong_high_score';

// Central game state; later phases will populate gameplay and input behavior.
const state = {
  mode: 'menu',
  level: 1,
  canvas: { width: CANVAS_WIDTH, height: CANVAS_HEIGHT },
  player: {
    x: 0,
    y: 0,
    width: BASE_PADDLE_WIDTH,
    height: 14,
    speed: 420,
    score: 0,
  },
  ai: {
    x: 0,
    y: 0,
    width: 90,
    height: 14,
    speed: BASE_AI_SPEED,
    reactionDeadzone: 12,
    score: 0,
  },
  ball: {
    x: 0,
    y: 0,
    radius: 8,
    vx: 0,
    vy: 0,
    baseSpeed: BASE_BALL_SPEED,
    maxSpeed: 640,
  },
  keys: { ArrowLeft: false, ArrowRight: false },
  totalScore: 0,
  highScore: 0,
  countdownTimer: 0,
  winningScore: WINNING_SCORE,
};

const dom = {
  aiScore: null,
  playerScore: null,
  totalScore: null,
  highScore: null,
  levelDisplay: null,
  statusText: null,
  startButton: null,
  pauseButton: null,
  resetButton: null,
  muteButton: null,
  levelPrompt: null,
  nextLevelButton: null,
  quitButton: null,
};

let ctx = null;
let lastTime = null;
let audioCtx = null;
let isMuted = false;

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

  dom.aiScore = document.getElementById('ai-score');
  dom.playerScore = document.getElementById('player-score');
  dom.totalScore = document.getElementById('total-score');
  dom.highScore = document.getElementById('high-score');
  dom.levelDisplay = document.getElementById('level-display');
  dom.statusText = document.getElementById('status-text');
  dom.startButton = document.getElementById('start-btn');
  dom.pauseButton = document.getElementById('pause-btn');
  dom.resetButton = document.getElementById('reset-btn');
  dom.muteButton = document.getElementById('mute-btn');
  dom.levelPrompt = document.getElementById('level-prompt');
  dom.nextLevelButton = document.getElementById('next-level-btn');
  dom.quitButton = document.getElementById('quit-btn');

  if (
    !dom.aiScore
    || !dom.playerScore
    || !dom.totalScore
    || !dom.highScore
    || !dom.levelDisplay
    || !dom.statusText
    || !dom.startButton
    || !dom.pauseButton
    || !dom.resetButton
    || !dom.muteButton
    || !dom.levelPrompt
    || !dom.nextLevelButton
    || !dom.quitButton
  ) {
    console.error('Unable to initialize Pong: required HUD or control elements were not found.');
    return;
  }

  canvas.width = state.canvas.width;
  canvas.height = state.canvas.height;

  applyLevelDifficulty(state.level);

  // Center each paddle horizontally and place it the same margin from its edge.
  state.ai.x = (state.canvas.width - state.ai.width) / 2;
  state.ai.y = PADDLE_MARGIN;
  state.player.x = (state.canvas.width - state.player.width) / 2;
  state.player.y = state.canvas.height - PADDLE_MARGIN - state.player.height;

  // Start the ball at court center with a diagonal serve at its base speed.
  state.ball.x = state.canvas.width / 2;
  state.ball.y = state.canvas.height / 2;
  state.ball.vx = state.ball.baseSpeed * 0.6;
  state.ball.vy = state.ball.baseSpeed * 0.8;

  state.highScore = loadHighScore();
  updateScoreboard();
  dom.statusText.textContent = 'Press Start';

  dom.startButton.addEventListener('click', startGame);
  dom.pauseButton.addEventListener('click', togglePause);
  dom.resetButton.addEventListener('click', resetGame);
  dom.muteButton.addEventListener('click', toggleMute);
  dom.nextLevelButton.addEventListener('click', nextLevel);
  dom.quitButton.addEventListener('click', resetGame);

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
  } else if (event.key === ' ') {
    event.preventDefault();
    togglePause();
  } else if (event.key === 'p' || event.key === 'P') {
    togglePause();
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

// Start or restart a match with fresh scores, paddle positions, and serve.
function startGame() {
  state.player.score = 0;
  state.ai.score = 0;
  applyLevelDifficulty(state.level);
  state.ai.x = (state.canvas.width - state.ai.width) / 2;
  state.ai.y = PADDLE_MARGIN;
  state.player.x = (state.canvas.width - state.player.width) / 2;
  state.player.y = state.canvas.height - PADDLE_MARGIN - state.player.height;
  updateScoreboard();
  resetRound();
  state.mode = 'playing';
  dom.statusText.textContent = 'Playing';
  dom.levelPrompt.hidden = true;
}

// Advance difficulty only after a completed level, then start the next match.
function nextLevel() {
  dom.levelPrompt.hidden = true;
  state.level += 1;
  startGame();
}

// Reset to the menu with a stationary ball; unlike startGame, this does not begin play.
function resetGame() {
  state.mode = 'menu';
  state.player.score = 0;
  state.ai.score = 0;
  state.totalScore = 0;
  state.level = 1;
  state.countdownTimer = 0;
  applyLevelDifficulty(state.level);
  state.player.x = (state.canvas.width - state.player.width) / 2;
  state.ai.x = (state.canvas.width - state.ai.width) / 2;
  state.ball.x = state.canvas.width / 2;
  state.ball.y = state.canvas.height / 2;
  state.ball.vx = 0;
  state.ball.vy = 0;

  updateScoreboard();
  dom.statusText.textContent = 'Press Start';

  if (dom.levelPrompt) {
    dom.levelPrompt.hidden = true;
  }
}

// Toggle only between active play and a paused match.
function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    dom.statusText.textContent = 'Paused';
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
    dom.statusText.textContent = 'Playing';
  }
}

// Offer progression after a player win; a computer win keeps progression hidden.
function endGame(winnerLabel) {
  state.mode = 'gameover';

  if (winnerLabel === 'Player') {
    dom.statusText.textContent = `Level ${state.level} Complete!`;
    dom.levelPrompt.hidden = false;
    playJingle('win');
  } else {
    dom.statusText.textContent = 'Computer Wins!';
    dom.levelPrompt.hidden = true;
    if (winnerLabel === 'Computer') {
      playJingle('lose');
    }
  }
}

// Keep the mute state reflected in the button's accessible and visible labels.
function toggleMute() {
  isMuted = !isMuted;
  dom.muteButton.setAttribute('aria-pressed', String(isMuted));
  dom.muteButton.textContent = isMuted ? 'Unmute' : 'Mute';
}

// Lazily create and resume one shared AudioContext for effects and jingles.
function getAudioContext() {
  if (!audioCtx) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextConstructor) {
      return null;
    }

    audioCtx = new AudioContextConstructor();
  }

  if (audioCtx.state === 'suspended') {
    const resumeResult = audioCtx.resume();
    if (resumeResult && typeof resumeResult.catch === 'function') {
      resumeResult.catch(error => {
        console.error('Unable to resume audio context:', error);
      });
    }
  }

  return audioCtx;
}

// Lazily create Web Audio nodes so unsupported browsers and muted games stay silent.
function playSound(type) {
  if (isMuted) {
    return;
  }

  const soundSettings = {
    paddle: { frequency: 440, duration: 0.06 },
    wall: { frequency: 300, duration: 0.05 },
    score: { frequency: 200, duration: 0.14 },
  };
  const sound = soundSettings[type];

  if (!sound) {
    console.error(`Unknown sound type: ${type}`);
    return;
  }

  const context = getAudioContext();
  if (!context) {
    return;
  }

  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.setValueAtTime(sound.frequency, now);

  // Ramp up briefly, then fade to near silence before the oscillator stops.
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.15, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, now + sound.duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + sound.duration);
}

// Schedule the full melody on one audio timeline; the mute check precedes context creation.
function playJingle(type) {
  if (isMuted) {
    return;
  }

  const sequences = {
    win: [
      [523.25, 0.12],
      [659.25, 0.12],
      [783.99, 0.12],
      [1046.5, 0.28],
    ],
    lose: [
      [392.0, 0.18],
      [349.23, 0.18],
      [329.63, 0.18],
      [261.63, 0.35],
    ],
  };
  const notes = sequences[type];

  if (!notes) {
    console.error(`Unknown jingle type: ${type}`);
    return;
  }

  const context = getAudioContext();
  if (!context) {
    return;
  }

  let noteStartTime = context.currentTime;
  for (const [frequency, duration] of notes) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.frequency.setValueAtTime(frequency, noteStartTime);
    gain.gain.setValueAtTime(0, noteStartTime);
    gain.gain.linearRampToValueAtTime(0.15, noteStartTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, noteStartTime + duration);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(noteStartTime);
    oscillator.stop(noteStartTime + duration);

    noteStartTime += duration;
  }
}

// Do not advance entities while the match is in a menu, paused, or gameover state.
function update(dt) {
  if (state.mode !== 'playing') {
    return;
  }

  updatePlayer(dt);
  // Keep the player responsive while AI and ball movement wait for the serve countdown.
  if (state.countdownTimer > 0) {
    state.countdownTimer = Math.max(0, state.countdownTimer - dt);
    if (state.countdownTimer === 0) {
      launchBall();
    }
    return;
  }

  updateAi(dt);
  updateBall(dt);
}

// Scale difficulty from the level baseline while clamping paddle width to a playable minimum.
function applyLevelDifficulty(level) {
  const levelOffset = level - 1;

  state.player.width = Math.max(
    MIN_PADDLE_WIDTH,
    BASE_PADDLE_WIDTH - levelOffset * PADDLE_WIDTH_STEP,
  );
  state.ball.baseSpeed = BASE_BALL_SPEED + levelOffset * BALL_SPEED_LEVEL_STEP;
  state.ball.maxSpeed = Math.max(640, state.ball.baseSpeed + 200);
  state.ai.speed = BASE_AI_SPEED + levelOffset * AI_SPEED_LEVEL_STEP;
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

// Keep the visible HUD scores synchronized with the game state.
function updateScoreboard() {
  dom.aiScore.textContent = String(state.ai.score);
  dom.playerScore.textContent = String(state.player.score);
  dom.totalScore.textContent = String(state.totalScore);
  dom.highScore.textContent = String(state.highScore);
  dom.levelDisplay.textContent = String(state.level);
}

// Keep storage failures explicit while allowing the game to continue with a zero score.
function loadHighScore() {
  try {
    const storedScore = localStorage.getItem(HIGH_SCORE_KEY);
    const parsedScore = parseInt(storedScore, 10);
    return Number.isNaN(parsedScore) || parsedScore < 0 ? 0 : parsedScore;
  } catch (error) {
    console.error('Unable to load high score from localStorage:', error);
    return 0;
  }
}

function saveHighScore(score) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch (error) {
    console.error('Unable to save high score to localStorage:', error);
  }
}

// Stage the ball below the AI paddle so each new rally visibly counts down before serving.
function resetRound() {
  state.ball.x = state.ai.x + state.ai.width / 2;
  state.ball.y = state.ai.y + state.ai.height + state.ball.radius + 2;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.countdownTimer = 3;
}

// Launch downward toward the player with a randomized horizontal serve angle.
function launchBall() {
  const angle = Math.random() * 0.9 - 0.45;

  state.ball.vx = state.ball.baseSpeed * Math.sin(angle);
  state.ball.vy = state.ball.baseSpeed * Math.cos(angle);
}

// Advance the ball by its velocity scaled to the elapsed frame time.
function updateBall(dt) {
  state.ball.x += state.ball.vx * dt;
  state.ball.y += state.ball.vy * dt;

  // Clamp the ball inside each side wall and enforce velocity away from that wall.
  if (state.ball.x - state.ball.radius <= 0) {
    state.ball.x = state.ball.radius;
    state.ball.vx = Math.abs(state.ball.vx);
    playSound('wall');
  }
  if (state.ball.x + state.ball.radius >= state.canvas.width) {
    state.ball.x = state.canvas.width - state.ball.radius;
    state.ball.vx = -Math.abs(state.ball.vx);
    playSound('wall');
  }

  // Award points only after the whole ball passes an end line, then reset the rally.
  if (state.ball.y + state.ball.radius < 0) {
    state.player.score += 1;
    // Total score accumulates across matches; high score persists across page loads.
    state.totalScore += 1;
    if (state.totalScore > state.highScore) {
      state.highScore = state.totalScore;
      saveHighScore(state.highScore);
    }
    updateScoreboard();
    playSound('score');
    if (state.player.score >= state.winningScore) {
      endGame('Player');
    } else {
      resetRound();
    }
    return;
  } else if (state.ball.y - state.ball.radius > state.canvas.height) {
    state.ai.score += 1;
    updateScoreboard();
    playSound('score');
    if (state.ai.score >= state.winningScore) {
      endGame('Computer');
    } else {
      resetRound();
    }
    return;
  }

  checkPaddleCollision(state.player, -1);
  checkPaddleCollision(state.ai, 1);
}

// Bounce only when the ball overlaps a paddle while moving toward it.
function checkPaddleCollision(paddle, bounceDirection) {
  const ballLeft = state.ball.x - state.ball.radius;
  const ballRight = state.ball.x + state.ball.radius;
  const ballTop = state.ball.y - state.ball.radius;
  const ballBottom = state.ball.y + state.ball.radius;
  const overlaps = ballRight >= paddle.x
    && ballLeft <= paddle.x + paddle.width
    && ballBottom >= paddle.y
    && ballTop <= paddle.y + paddle.height;
  const movingTowardPaddle = (bounceDirection === -1 && state.ball.vy > 0)
    || (bounceDirection === 1 && state.ball.vy < 0);

  if (!overlaps || !movingTowardPaddle) {
    return;
  }

  // Snap beyond the paddle edge to prevent the ball remaining embedded in it.
  state.ball.y = bounceDirection === -1
    ? paddle.y - state.ball.radius
    : paddle.y + paddle.height + state.ball.radius;

  // Offset from paddle center controls the bounce angle; preserve current speed.
  const hitOffset = Math.max(
    -1,
    Math.min(
      (state.ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2),
      1,
    ),
  );
  const angle = hitOffset * MAX_BOUNCE_ANGLE;
  const speed = Math.hypot(state.ball.vx, state.ball.vy);
  // Increase rally speed after each paddle hit, but never exceed the configured maximum.
  const nextSpeed = Math.min(state.ball.maxSpeed, speed + BALL_SPEED_INCREMENT);

  state.ball.vx = nextSpeed * Math.sin(angle);
  state.ball.vy = bounceDirection * nextSpeed * Math.cos(angle);
  playSound('paddle');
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

  // Render the ball as a filled circle at its current position.
  context.beginPath();
  context.arc(
    state.ball.x,
    state.ball.y,
    state.ball.radius,
    0,
    Math.PI * 2,
  );
  context.fillStyle = '#f5f5f5';
  context.fill();

  // Dim inactive states and show the prompt appropriate to the current match state.
  if (state.mode !== 'playing') {
    let prompt = 'Press Start';

    if (state.mode === 'paused') {
      prompt = 'Paused';
    } else if (state.mode === 'gameover') {
      prompt = state.player.score >= state.winningScore
        ? `Level ${state.level} Complete!`
        : 'Computer Wins!';
    }

    context.fillStyle = 'rgba(0, 0, 0, 0.65)';
    context.fillRect(0, 0, state.canvas.width, state.canvas.height);
    context.fillStyle = '#f5f5f5';
    context.font = '24px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(prompt, state.canvas.width / 2, state.canvas.height / 2);
  }

  if (state.mode === 'playing' && state.countdownTimer > 0) {
    context.fillStyle = '#f5f5f5';
    context.font = 'bold 64px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(
      String(Math.ceil(state.countdownTimer)),
      state.canvas.width / 2,
      state.canvas.height / 2,
    );
  }
}

init();
