# 88 · 2048
**Skills:** 2D arrays and grid logic, sliding and merging algorithms, CSS transitions and animations, undo with a history stack, keyboard and swipe input, localStorage.
**Level:** Games · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
The famous number puzzle. Slide all the tiles in one direction. When two tiles with the same number touch, they merge into one tile with their sum. Reach the **2048** tile to win, or keep going for a higher score. You can also play on a 3×3, 5×5 or 6×6 board.

## How it is helpful
- **A complete lesson in algorithms:** the move logic (slide, then merge once) is a classic problem that teaches loops, sorting and careful thinking about edge cases.
- **Learn animation the easy way:** tiles move with plain CSS transitions. JavaScript only changes two numbers per tile.
- **Practise state management:** score, history, win and game-over, and saving, all kept in step.
- **Brain training:** planning a few moves ahead makes it a fun puzzle.

## How it works
1. **State:** the game is a list of tiles. Each tile is `{id, v, r, c}` (value, row, column). The grid is not stored separately. It is just the tiles' positions.
2. **A move (`move(dir)`):**
   - Each row (or column, for up and down) is handled on its own.
   - The tiles in that line are sorted so the one **closest to the target edge comes first**.
   - Going through them in that order, each tile either **merges** with the previous tile (same value, and that one has not merged yet) or **slides** to the next free cell next to the edge.
   - The "has not merged yet" check is why `[2, 2, 4]` becomes `[4, 4]` and not `[8]`.
   - If nothing moved, the key press is ignored and no new tile appears.
3. **Animation:**
   - Each tile is a `<div>` placed with CSS variables `--r` and `--c` inside a `transform: translate(...)`.
   - When JavaScript changes `--r` or `--c`, the CSS `transition` slides the tile smoothly.
   - A merged tile slides on top of its partner. After 125 ms the partner is removed, the survivor shows its new number, and a "pop" animation plays.
   - Input is paused during those 125 ms, but one key press is remembered so fast players do not lose a move.
4. **New tiles:** after every real move, a 2 (90%) or 4 (10%) appears in a random empty cell.
5. **Game over:** the board is full **and** no two neighbours are equal (`canMove()`).
6. **Win:** the first time a tile reaches the target (2048, or 256 on 3×3) a message offers "Keep going".
7. **Undo:** before every move, a snapshot of the tiles and score is pushed on a stack (the last 30 are kept). Undo pops it.
8. **Saving:** each board size has its own saved game and best score in `localStorage`, so you can switch sizes and come back.
9. **Sizing:** the board uses CSS variable `--n` and container units (`cqw`), so tile sizes and font sizes follow the board size on any screen.

## Build it in 5 steps
1. **Board and tiles:** the grid, tile positions, spawning random tiles.
2. **Slide and merge:** the move algorithm for one direction, then all four with the `cellAt()` helper.
3. **Animations:** switch to a `translate` position and add the transition, spawn and pop effects.
4. **Rules:** score, best score, game over, win and keep going.
5. **Extras:** undo, board sizes, swipe controls, saved games.

## Challenges
- Add a "hint" button that shows the best next move
- Let the player choose the colour theme
- Add a timer mode: get the highest score in 3 minutes
- Write an auto-player that tries all 4 moves and picks the one with the most empty cells
