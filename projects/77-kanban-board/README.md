# 77 · Kanban Board
**Skills:** DOM building, HTML5 drag & drop, localStorage, filtering, `<dialog>`, CSS grid.
**Level:** Productivity apps · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
A Trello-style task board. Tasks live as cards in three columns (**To Do → In Progress → Done**), so you can see the state of your work at a glance.

## How it is helpful
- **Visual workflow:** you instantly see what is pending, what is being worked on, and what is finished.
- **Focus:** limiting what sits in "In Progress" helps you finish tasks instead of starting too many.
- **Prioritising:** colour-coded priority (High / Medium / Low) and overdue dates show what needs attention first.
- **Real-world use:** students (assignments), freelancers (client work), developers (sprint tasks) and small teams all use Kanban boards.
- **Private and instant:** no sign-up, no server. Your data stays in your browser.

## How it works
1. **State:** all cards live in one array, `cards = [{id, col, title, desc, pri, due}]`. This array is the single source of truth.
2. **Render:** `render()` clears the board and rebuilds each column and card from the array (using `createElement` and `textContent`, which is safe from HTML injection). Search and priority filters are applied here.
3. **Add / edit:** the `<dialog>` form either edits an existing card object or pushes a new one, then calls `save()` and `render()`.
4. **Delete + Undo:** the removed card and its position are kept in `trash`, so Undo can put it back in the same spot.
5. **Drag & drop:**
   - `dragstart` remembers the card being dragged.
   - `dragover` on a column calls `after()`, which compares the mouse Y position with each card's middle to find where to insert.
   - `dragend` calls `drop()`, which reads the card's new column and next sibling from the DOM and updates the array.
6. **Persistence:** `save()` writes the array to `localStorage` as JSON; `load()` reads it on start (both in try/catch, in case storage is blocked).
7. **Touch fallback:** the ◀ ▶ buttons change `card.col`, since HTML5 drag & drop does not work on most touch screens.

## Build it in 4 steps
1. **Layout:** header with search and filter, 3-column CSS grid, card styles (`style.css`).
2. **CRUD:** the `cards` array, `render()`, the `<dialog>` form, delete with Undo.
3. **Drag & drop:** `dragstart`, `dragover`, `dragend`, plus the `after()` and `drop()` helpers.
4. **Persistence and polish:** localStorage, search and filter, overdue dates, ◀ ▶ buttons.

## Challenges
- Add, rename and delete columns
- Export / import the board as JSON
- Card colour labels
- Sort cards by due date
