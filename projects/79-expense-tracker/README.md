# 79 · Expense Tracker
**Skills:** canvas drawing, data aggregation, date handling, forms and validation, CSV export, localStorage.
**Level:** Productivity apps · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
A personal finance app. You log what you spend, and it shows where your money goes with a **doughnut chart** (by category) and a **bar chart** (last 6 months), plus a monthly budget bar.

## How it is helpful
- **Awareness:** most people do not know where their money goes. Seeing it by category makes it obvious.
- **Budget control:** the progress bar turns green, then amber at 75%, then red when you pass your budget.
- **Real-world skill:** you learn to group and total data, the same idea behind every dashboard and report.
- **Portable:** export everything to CSV and open it in Excel or Google Sheets.
- **Private:** your data stays in your browser. No account, no server.

## How it works
1. **State:** one object `S = {budget, tx: [{id, title, amt, cat, date}]}`. The current month is just a string like `"2026-12"`.
2. **Month filter:** `monthTx()` keeps the transactions whose `date` starts with that string. Everything on screen (summary, list, charts) is built from it.
3. **Summary:** total spent, budget progress, daily average (spent ÷ days so far), and top category.
4. **Aggregation:** `totals()` loops through transactions and adds up the amount per category, which is the data for the doughnut chart.
5. **Canvas charts (no libraries):**
   - `fit()` sizes the canvas for sharp, high-DPI screens.
   - The doughnut turns each category's share into an angle, then draws an arc for the outer edge and another back along the inner edge.
   - The bar chart scales each bar against the biggest month and draws a rounded bar with a gradient.
   - Charts redraw on every change and on window resize.
6. **Form:** validates title, amount (> 0) and date. The same form also edits: `editId` decides between update and add.
7. **Delete + Undo:** the removed item and its position are kept, so Undo puts it back.
8. **CSV export:** quotes are escaped, and text starting with `=`, `+`, `-` or `@` gets a `'` in front, so a spreadsheet cannot run it as a formula.

## Build it in 5 steps
1. **Layout:** summary cards, a form and list on the left, charts on the right.
2. **Data and form:** add, validate, save and render transactions.
3. **Month navigation and summary:** filter by month and calculate the totals.
4. **Charts:** draw the doughnut, then the bars. Handle the empty state.
5. **Polish:** budget bar, edit, undo, CSV export, search and category filter.

## Challenges
- Income as well as expenses, with a net balance
- Recurring expenses (rent, subscriptions)
- Hover tooltips on the charts
- Custom categories with colours
