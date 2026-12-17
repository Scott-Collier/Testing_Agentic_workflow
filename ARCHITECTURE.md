# Architecture: Vanilla Pong

## 1. Overview
A lightweight, single-player Pong game built with vanilla HTML, CSS, and JavaScript. Designed to run as static files on GitHub Pages with zero build step and zero external dependencies.

## 2. File Tree
```text
/
├── index.html       # Page structure, canvas element, score/status container, script entry
├── styles.css       # Layout, responsive canvas styling, typography, visual theme
├── game.js          # Game loop, input handling, physics, computer AI, collision, rendering
├── ARCHITECTURE.md  # System structure and contracts (this file)
└── PLAN.md          # Implementation roadmap and task status
```

## 3. Core Data Structures and State
Maintain a single central `state` object in `game.js`:

- `mode`: `'menu' | 'playing' | 'paused' | 'gameover'`
- `canvas`: `{ width: number, height: number }`
- `player`: `{ x: number, y: number, width: number, height: number, speed: number, score: number }`
- `ai`: `{ x: number, y: number, width: number, height: number, speed: number, reactionDeadzone: number, score: number }`
- `ball`: `{ x: number, y: number, radius: number, vx: number, vy: number, baseSpeed: number, maxSpeed: number }`
- `keys`: `{ ArrowLeft: boolean, ArrowRight: boolean }`
- `winningScore`: `number` (default `7`)

## 4. Module and Function Responsibilities (`game.js`)
- **Initialisation (`init`)**: Sets up canvas dimensions, binds keyboard and button events, initialises entities, and starts `requestAnimationFrame`.
- **Input Handler (`handleKeyDown`, `handleKeyUp`)**: Tracks `ArrowLeft` and `ArrowRight` states and prevents default browser scrolling on arrow keys.
- **State Transitions (`startGame`, `togglePause`, `resetRound`, `endGame`)**: Manages match flow, resets ball position and serve direction, and records scores.
- **Update Loop (`update(dt)`)**: Advances simulation using delta time (`dt` in seconds) across:
  - `updatePlayer(dt)`: Moves player paddle within left and right canvas bounds.
  - `updateAi(dt)`: Moves computer paddle toward `ball.x` with capped speed and a small deadzone to keep gameplay fair and beatable.
  - `updateBall(dt)`: Moves ball, handles left/right wall bounces, checks paddle collisions, adjusts deflection angle based on hit offset, slightly increases speed on paddle hits, and awards points when the ball passes top or bottom bounds.
- **Renderer (`render`)**: Clears the canvas and draws court markings, paddles, ball, scores, and overlay prompts (`Start`, `Paused`, `Game Over`).

## 5. Conventions and Constraints
- Use plain ES5/ES6 JavaScript with clear function names and short comments on non-obvious math.
- Keep all game logic deterministic enough for easy tuning via constants at the top of `game.js`.
- Do not add build tools, bundlers, or external libraries unless required by a future plan item.