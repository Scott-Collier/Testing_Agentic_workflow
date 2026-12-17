# Implementation Plan 2: Vanilla Pong Upgrades

Status legend: `[TODO]` | `[IN PROGRESS]` | `[DONE]`

## Phase 1: Reset Button & HUD Additions
- [DONE] 1.1 Update `index.html` and `styles.css` to rename the Restart button to `Reset` (`#reset-btn`), add `Level`, `Total`, and `High Score` displays to `#hud`, and add a Next Level / Quit prompt container or overlay controls.
- [DONE] 1.2 Update `game.js` so `#reset-btn` clears scores, resets to `menu` mode (waiting for `Start`), and does not auto-start the match.

## Phase 2: Total Score & Persistent High Score
- [TODO] 2.1 Track `totalScore` across rallies/levels and `highScore` (loaded from and saved to `localStorage`) in `game.js`, updating the HUD whenever points are scored.

## Phase 3: Level Progression & Difficulty Scaling
- [TODO] 3.1 Add `level` state and difficulty scaling in `game.js` (smaller player paddle width, faster ball `baseSpeed`, and faster AI `speed` per level).
- [TODO] 3.2 On winning a level, prompt the player to choose `Next Level` (advances level and starts next match) or `Quit` (returns to `menu` / resets run).

## Phase 4: AI Serve & 3-2-1 Countdown
- [TODO] 4.1 Position the ball at the AI paddle at the start of each game/round and run a `3, 2, 1` countdown before launching the ball toward the player.

## Phase 5: Win & Lose Audio Jingles
- [TODO] 5.1 Add short (< 5s) Web Audio API melodies in `game.js` for winning a level (upbeat jingle) and losing (disappointing jingle), respecting the mute toggle.

## Phase 6: Deployment
- [TODO] 6.1 Commit and push all updated files to `main` and verify the live GitHub Pages URL.
