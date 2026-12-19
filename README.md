# Sweet Haven Bakery — AdilYamigo

Original 2D browser bakery management game. 300 progressively configured levels across 15 chapters, 9 photorealistic generated cake recipes, original generated bakery and baking-stage artwork, four upgrade categories, VIP orders, weekend and celebration rushes, five-star ratings, coins and local saved progress.

## Play locally
Extract the ZIP and open index.html in a modern browser. All artwork, styles and scripts are local; no external dependency or build step. The same directory can be served with `python -m http.server 8000` and opened at http://localhost:8000.

## GitHub Pages deployment
1. Create an empty GitHub repository named sweet-haven-bakery.
2. Extract this ZIP into a folder. Open a terminal in that folder (index.html must be in the root).
3. Run:
   ```bash
   git init
   git add .
   git commit -m "Launch Sweet Haven Bakery"
   git branch -M main
   git remote add origin https://github.com/adilyameen/sweet-haven-bakery.git
   git push -u origin main
   ```
4. GitHub repository Settings → Pages → Deploy from a branch → main → /(root) → Save.
5. After deployment, visit https://adilyameen.github.io/sweet-haven-bakery/ (adjust for your actual repository/username).

## Controls
Tap or click a customer ticket, select their batter, take the cake out after its timer completes, choose frosting and toppings, then serve. You may switch customer tickets while an oven runs. Remove cakes within 13 seconds of their ready notification. Wrong ingredients cost patience and reduce the star rating. Keyboard 1–4 select the current available action; Escape pauses/resumes. Use the sound button to mute.
Serve 60% or more customers to unlock a level; fast, accurate service earns up to five stars. The first nine recipes unlock gradually up to level 71; later chapters introduce greater traffic and tighter patience. Level difficulty is procedurally configured rather than 300 separately drawn scenes.
Bank coins after each shift, then buy oven racks, oven speed, customer patience and tip upgrades. Completed levels, coins, upgrades and best stars save in localStorage; in-progress shifts do not persist after reload. Progress is browser/site-specific, and clearing site data removes it.

## Files
- index.html: UI
- style.css: responsive layout and visual styling
- engine.js: game rules and level generation
- game.js: user interaction, sound, rendering and save handling
- assets/: three original generated image sheets, optimised to JPEG
- tests/engine.test.cjs: automated game-rule test
- .nojekyll: static GitHub Pages configuration

## Test
From the extracted directory, run `node tests/engine.test.cjs` with Node.js. This simulates completing all 300 levels, purchases, saving, errors, oven burns, and a failed shift. It does not require a browser.
