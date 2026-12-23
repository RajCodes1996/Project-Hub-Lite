# 💻 Mini Code Playground
**Skills:** iframe sandbox, postMessage, encoding, storage · **Level:** Capstone · **Files:** index.html, style.css, app.js

## What is it?
Write HTML, CSS and JavaScript and see the result live, with a console, share links and download.

## How it is helpful
Lets you try ideas quickly and shows how online editors work.

## How it works
- The three editors are combined into one page and placed in `srcdoc`.
- The iframe is sandboxed, so preview code cannot touch the playground.
- `postMessage` sends console output back.
- A share link holds the code after `#`.

## Build it in 5 steps
1. Add three editors and a preview.
2. Run code with `srcdoc` and add auto-run.
3. Capture the console.
4. Save the work.
5. Add share and download.

## Challenges
1. Add line numbers.
2. Add starter templates.
3. Switch the layout.
4. Save several projects.

> An endless loop can freeze the page. Turn off Auto-run while writing loops.
