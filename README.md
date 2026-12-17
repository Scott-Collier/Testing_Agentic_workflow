# Testing Agentic Workflow: Vanilla Pong

A minimal single-player Pong game built with vanilla HTML, CSS, and JavaScript, created in `Testing_Agentic_workflow` to test a low-token, browser-based AI planning and coding workflow for deployment on GitHub Pages.

## Project Structure

```text
/
├── index.html       # Page structure, canvas element, HUD/controls container, script entry
├── styles.css       # Layout, canvas styling, typography, visual theme
├── game.js          # Game loop, input handling, physics, AI opponent, rendering
├── README.md        # Repository overview and setup notes (this file)
├── ARCHITECTURE.md  # System design, data structures, and function responsibilities
└── PLAN.md          # Phased task roadmap and completion status
```

## Controls and Gameplay

- **Move Paddle:** `ArrowLeft` and `ArrowRight` keys (player controls the bottom paddle; the computer controls the top paddle).
- **Pause / Resume:** `Space` or `P` key (once state management is implemented).
- **Objective:** Deflect the ball past the computer paddle to score points and reach the winning score first.

## Running and Deploying

1. **Local / Codespaces Preview:** Serve the repository root over HTTP (for example, using the Live Server extension in GitHub Codespaces or `python3 -m http.server` in the project directory) and open `index.html` in a browser.
2. **GitHub Pages:** Push changes to the `main` branch, open **Settings > Pages** in GitHub, set the source to deploy from the `main` branch root (`/`) folder, and open the published Pages URL.

## Workflow Notes

- `ARCHITECTURE.md` holds the structural contract so planning prompts do not need to re-explain the whole project.
- `PLAN.md` tracks task status (`[TODO]`, `[IN PROGRESS]`, `[DONE]`) across incremental steps.
- Keep changes scoped to the active step in `PLAN.md` and request concise, targeted edits rather than full-file rewrites.