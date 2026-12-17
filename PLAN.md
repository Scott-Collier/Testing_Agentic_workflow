### `PLAN.md`

```markdown
# Implementation Plan: Vanilla Pong

Status legend: `[TODO]` | `[IN PROGRESS]` | `[DONE]`

## Phase 1: Repository and Skeleton
- [DONE] 1.1 Create `index.html` with a `<canvas>` element, basic HUD/controls container, and `<script src="game.js" defer></script>`.
- [DONE] 1.2 Create `styles.css` to centre the game on screen with clean contrast and fixed or aspect-locked canvas sizing.
- [DONE] 1.3 Create `game.js` with the `state` object and a basic `requestAnimationFrame` loop that clears and renders an empty court.

## Phase 2: Paddles and Controls
- [DONE] 2.1 Render the player paddle (bottom) and computer paddle (top) on the canvas.
- [DONE] 2.2 Wire `ArrowLeft` and `ArrowRight` key listeners to move the player paddle smoothly and clamp it inside the left and right canvas edges.
- [DONE] 2.3 Implement basic computer AI that tracks the ball horizontally at a capped speed with a deadzone so it can still be beaten.

## Phase 3: Ball Physics and Collisions
- [DONE] 3.1 Render the ball and move it each frame using delta time (`dt`).
- [DONE] 3.2 Add left and right wall reflection so the ball bounces cleanly off side boundaries.
- [DONE] 3.3 Add top and bottom paddle collision detection, prevent ball sticking inside a paddle, and vary bounce angle based on where the ball strikes the paddle.
- [DONE] 3.4 Increment ball speed slightly on paddle hits up to a defined maximum speed.

## Phase 4: Scoring, Match States, and Polish
- [DONE] 4.1 Detect top and bottom out-of-bounds scoring, update player and computer scores, and reset the ball for the next rally.
- [DONE] 4.2 Add `menu`, `playing`, `paused` (`Space` or `P` key), and `gameover` states with a restart option when a player reaches the winning score.
- [DONE] 4.3 Add optional simple sound effects using the Web Audio API (paddle hit, wall bounce, score) with a mute toggle.

## Phase 5: Deployment to GitHub Pages
- [TODO] 5.1 Push `index.html`, `styles.css`, and `game.js` to the `main` branch of `Testing_Agentic_workflow`.
- [TODO] 5.2 Enable GitHub Pages in repository settings (deploy from `main` branch, root `/`) and verify the live game URL in the browser.