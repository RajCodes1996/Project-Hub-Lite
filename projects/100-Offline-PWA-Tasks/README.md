# 📲 Offline PWA Tasks
**Skills:** PWA, service worker, Cache API, storage · **Level:** Capstone
**Files:** index.html, style.css, app.js, sw.js, manifest.webmanifest, icon-192.png, icon-512.png

## What is it?
An installable task manager that works offline.

## How it is helpful
Teaches what turns a web page into an app.

## How it works
- The manifest names the app and its icons.
- The service worker caches the files and serves them when the network fails.
- Tasks are saved in `localStorage`.

## Run it
Service workers need `https` or localhost:
`python -m http.server` then open `http://localhost:8000/projects/100-offline-pwa-tasks/`.

## Build it in 5 steps
1. Build the task list and save it.
2. Add filters, due dates and undo.
3. Add the manifest and icons.
4. Write the service worker.
5. Stop the server and reload to test.

## Challenges
1. Edit tasks.
2. Add categories.
3. Show an "update available" message.
4. Move storage to IndexedDB.
