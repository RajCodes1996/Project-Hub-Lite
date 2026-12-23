# ✏️ Whiteboard
**Skills:** Pointer events, Canvas, undo/redo stacks, Storage · **Level:** Advanced · **Files:** index.html, style.css, app.js

## What is it?
A drawing board with pen, eraser, line, rectangle and ellipse, colours, undo/redo and PNG export.

## How it is helpful
Teaches the history pattern used in real editors.

## How it works
- Each stroke or shape is an object in `actions`.
- The canvas is redrawn from that list.
- Undo moves the last action to `redoList`; redo moves it back.
- The list is saved in `localStorage`, so the drawing survives a reload.

## Build it in 5 steps
1. Draw freehand with pointer events.
2. Add colour and size.
3. Store strokes and add undo/redo.
4. Add shapes and the eraser.
5. Add saving and PNG export.

## Challenges
1. Add a text tool.
2. Add filled shapes.
3. Add zoom and pan.
4. Draw smoother lines with curves.
