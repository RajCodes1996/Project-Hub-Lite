# 81 · Focus Suite
**Skills:** timers with real timestamps, SVG progress ring, state machines, Web Audio, canvas charts, localStorage.
**Level:** Productivity apps · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
A Pomodoro timer linked to a task list. You pick a task, work in focused 25-minute rounds, take short breaks, and see your daily and weekly focus stats.

## How it is helpful
- **Beats distraction:** a short, fixed round is easier to start than "work on this all day".
- **Prevents burnout:** built-in breaks, with a longer one after every 4 rounds.
- **Shows real effort:** each finished round is counted on the task (🍅 2 / 4), so you see progress and learn how long things really take.
- **Motivation:** a daily goal bar, a day streak and a weekly chart.
- **Real-world skill:** timers, state machines and charts appear in many apps.
- **Private:** your data stays in your browser.

## How it works
1. **State:** settings and data are stored as `D = {set, tasks, log}`. The timer lives in `T = {mode, left, running, end, count}`.
2. **Accurate timer:** `setInterval` is only used to *refresh the screen*. Remaining time is always `end − Date.now()`, so it stays correct even if the browser slows down a background tab (a counter that subtracts 1 each tick would drift).
3. **State machine:** Focus → (short break) → Focus → … and after every 4th focus round → long break. `finish()` decides the next mode, and "Auto-start next" can start it for you.
4. **Linking tasks:** the active task is remembered. When a focus round ends, a log entry is saved and that task's 🍅 count goes up.
5. **Progress ring:** an SVG circle with `stroke-dasharray` equal to its circumference. The `stroke-dashoffset` is set to `C × (1 − left/total)`, so the ring empties as time runs out.
6. **Alerts:** a short beep with the Web Audio API, a toast message, and the remaining time in the browser tab title.
7. **Stats:** totals are calculated from the log by date: today's minutes, week total, day streak, and the 7-day bar chart drawn on canvas with a dashed daily-goal line.
8. **Shortcuts:** Space starts and pauses.

## Build it in 5 steps
1. **Layout:** timer card, task list, stats cards.
2. **Timer engine:** start, pause, reset, with timestamps.
3. **Modes:** focus and breaks, the 4-round cycle, the progress ring.
4. **Tasks and log:** add, select and finish tasks, and log each finished round.
5. **Stats and polish:** the weekly chart, goal bar, settings, sound, tab title.

## Challenges
- Browser notifications when a round ends
- Ambient sounds (rain, cafe) with the Audio API
- Per-task time reports
- Keep the timer running after a page refresh
