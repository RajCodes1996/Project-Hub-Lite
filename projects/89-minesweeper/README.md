# 💣 Minesweeper
**Skills:** recursion idea (flood fill), grids, timers, events · **Level:** Intermediate · **Files:** index.html, style.css, app.js

## What is it?
The classic puzzle: open every safe cell without hitting a mine. Three levels, flags, timer and best times.

## How it is helpful
Teaches 2D grid maths, flood fill, game state and mouse, touch and keyboard input.

## How it works
- The board is a flat array; `row * width + column` gives the index.
- Mines are placed after your first click, so it is always safe.
- Opening a 0 cell spreads to its neighbours using a stack (iterative flood fill, the same idea as recursion).
- Best time per level is stored in `localStorage`.

## Build it in 5 steps
1. Draw a grid of buttons with CSS Grid.
2. Write `neighbours(i)`, then place mines and count numbers.
3. Open cells and add the flood fill.
4. Add flags, win and lose checks.
5. Add the timer, levels and best times.

## Challenges
1. Add a custom board size.
2. Add `?` marks after flags.
3. Rewrite `flood` with recursion and compare.
4. Count games won and your win rate.
