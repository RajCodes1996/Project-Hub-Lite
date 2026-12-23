# 🖼️ Image Editor
**Skills:** Canvas, pixel maths, FileReader, pointer events · **Level:** Advanced · **Files:** index.html, style.css, app.js

## What is it?
A browser photo editor: filters, crop, rotate, flip, undo and PNG download. Your image never leaves your device.

## How it is helpful
Shows how photo apps change pixels.

## How it works
- `FileReader` loads the file; large images are scaled to 1200 px.
- Filters loop over `getImageData` pixels (4 values each: red, green, blue, alpha).
- Filters are re-applied to the untouched source, so sliders lose no quality.
- Rotate, flip and crop create a new canvas and keep the old one for undo.

## Build it in 5 steps
1. Load an image onto a canvas.
2. Add a brightness slider with pixel maths.
3. Add more filters and blur.
4. Add rotate, flip and drag-to-crop.
5. Add undo, reset and download.

## Challenges
1. Add filter presets.
2. Add text on the image.
3. Move filters to a Web Worker.
4. Add a before/after toggle.
