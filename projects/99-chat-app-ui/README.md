# 💬 Chat App UI
**Skills:** BroadcastChannel, storage, DOM rendering · **Level:** Capstone · **Files:** index.html, style.css, app.js

## What is it?
A chat screen with rooms, typing indicator and sync between tabs of one browser. It is not an internet chat.

## How it is helpful
Practises the interface and events of a real chat app.

## How it works
- `BroadcastChannel` sends messages and typing events to other tabs.
- A heartbeat each second shows who is online.
- History (last 200 messages) is saved in `localStorage`.
- A demo bot replies when no other tab is in the room.

## Build it in 5 steps
1. Build the message list and form.
2. Save and reload history.
3. Sync tabs with `BroadcastChannel`.
4. Add typing and online status.
5. Add rooms and the bot.

## Challenges
1. Add emoji reactions.
2. Add unread counts per room.
3. Send small images.
4. Connect a WebSocket server.
