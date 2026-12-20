# 80 · Habit Tracker
**Skills:** date maths, streak algorithms, CSS Grid heatmaps, conic-gradient progress ring, dialogs, localStorage.
**Level:** Productivity apps · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
A daily habit tracker. You create habits (drink water, read, workout…), tick them off each day, and watch your **streaks** and a **GitHub-style heatmap** grow.

## How it is helpful
- **Consistency beats intensity:** seeing an unbroken chain makes you want to keep it going. This is the "don't break the chain" method.
- **Instant feedback:** the progress ring shows how much of today is done.
- **Honest picture:** the 30-day rate and heatmap show what you really do, not what you think you do.
- **Flexible:** forgot to tick yesterday? Click that day in the week strip or heatmap to fix it.
- **Real-world skill:** streak logic, date handling and heatmaps appear in fitness, learning and productivity apps.
- **Private:** your data stays in your browser.

## How it works
1. **State:** `H = [{id, name, icon, color, created, log:{'2026-12-20':1}}]`. A day is "done" if its date key exists in `log`, so toggling is just add or delete a key.
2. **Dates:** all dates are *local* (`ymd()`), never UTC, so a check-in at 11 PM does not land on tomorrow. `add(d, n)` moves by days safely across months.
3. **Current streak:** start at today (or yesterday if today is not done yet, so the streak is not lost until the day really ends), then step backwards while the date is in `log`.
4. **Best streak:** sort all dates, then count runs where each date is exactly one day after the previous one.
5. **30-day rate:** days done ÷ days since the habit was created (capped at 30), so a new habit is not unfairly punished.
6. **Heatmap:** a CSS grid with 7 rows and `grid-auto-flow: column`, so each column is one week (Monday first). `cells(weeks)` builds the list of days. Future days are hidden; clicking a day toggles it.
7. **Overall heatmap:** for each day, the fraction of existing habits completed sets the cell opacity.
8. **Progress ring:** `conic-gradient(green X%, grey 0)` with a smaller circle on top. The percentage is a CSS variable.
9. **Midnight rollover:** the page checks the date every minute and when the tab becomes visible, then re-renders.
10. **Delete with Undo:** the habit and its position are kept so it can be restored.

## Build it in 5 steps
1. **Data and dates:** the habits array, local date helpers, save and load.
2. **Check-ins:** the week strip and the "done today" button with `toggle()`.
3. **Streaks:** current, best and 30-day rate.
4. **Heatmaps:** build the grid per habit, then the overall one.
5. **Polish:** the dialog (icon and colour pickers), the progress ring, undo, midnight refresh.

## Challenges
- Weekly goals (for example "3 times a week")
- Reminders with the Notifications API
- Notes for each check-in
- Export and import as JSON
