# 87 · Snake Pro
**Skills:** game loop, `requestAnimationFrame`, canvas drawing, collision detection, keyboard / touch input, Web Audio, localStorage.
**Level:** Games · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
The classic Snake game, upgraded: levels that get faster, obstacles that appear, golden bonus food, two game modes, sound, a saved high score, and controls for keyboard, touch swipe and on-screen buttons.

## How it is helpful
- **Learn how every game works:** a game is a loop that reads input, updates the state, and draws the result. Snake is the simplest complete example.
- **Practise the core ideas:** arrays as a snake body, grid coordinates, collision checks and score and level logic.
- **Fun to extend:** every new rule (a power-up, a new mode) is a small change, so it is a great project to experiment with.
- **Real-world skill:** the same loop, input handling and canvas drawing are used in browser games, animations and interactive charts.

## How it works
1. **State:** one object `G` holds the snake (an array of `{x, y}` cells, head first), the direction, the food, the bonus, the obstacles, the score and the level. Everything on screen is drawn from it.
2. **Game loop:**
   - `requestAnimationFrame` calls `loop()` about 60 times per second.
   - A *time accumulator* adds up the elapsed time. When it passes the step time (150 ms at level 1, 10 ms faster per level, minimum 60 ms), the game runs one `step()`.
   - This way the game speed does not depend on the screen's refresh rate.
3. **One step:**
   - Work out the new head cell (head + direction).
   - **Walls:** in Classic mode, leaving the board ends the game. In Wrap-around mode, the coordinates wrap with `(x + N) % N`.
   - **Collisions:** check the obstacles and the snake's own body. The tail cell is not counted, because the tail moves away in the same step.
   - **Eating:** if the head is on the food, the snake grows. Otherwise `pop()` removes the tail so the length stays the same.
4. **Levels:** every 5 foods the level goes up, the game speeds up and 2 new obstacles appear (never within 5 cells of the head). Every 7 foods a golden bonus appears for a few seconds, worth 50 points.
5. **Input:**
   - Keyboard: arrows or WASD, Space to pause, R to restart.
   - Phone: swipe on the board (the distance between touch start and end decides the direction), or use the on-screen buttons.
   - A small buffer holds up to 2 turns, so two quick key presses are not lost. U-turns are ignored.
6. **Drawing:** the board is a canvas, redrawn every frame. The snake colour changes smoothly from head to tail (`hsl` hue), the head has eyes that follow the direction, and the food pulses with `Math.sin`. The canvas is scaled for sharp, high-DPI screens.
7. **Sound:** short beeps generated with the Web Audio API, so no audio files are needed.
8. **Saving:** the best score for each mode, the chosen mode and the sound setting are saved in `localStorage`.
9. **Pausing:** the game pauses on its own when the tab is hidden or the window loses focus.

## Build it in 5 steps
1. **Board and snake:** the canvas, the grid, drawing the snake, moving it on a timer.
2. **Input and rules:** keyboard control, food, growing, walls and self-collision, game over.
3. **Game loop:** switch to `requestAnimationFrame` with the accumulator, and add pause and restart.
4. **Progression:** score, levels, speed, obstacles, bonus food, high score.
5. **Polish:** touch controls, sound, wrap-around mode, effects, the overlay screens.

## Challenges
- Add a "speed" difficulty menu (Easy, Normal, Hard)
- Add a second power-up that slows the snake for a few seconds
- Let a friend play on the same keyboard (a second snake with other keys)
- Replace the random obstacles with hand-made level maps
