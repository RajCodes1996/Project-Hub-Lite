# 93 · Admin Dashboard
**Skills:** dashboard layout, data aggregation, canvas charts, sortable / filterable / paginated tables, CSV export, drawers and hash routing.
**Level:** Advanced UI tools · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
A dashboard like the ones companies use to run an online shop. It shows key numbers (revenue, orders, average order, refund rate), a revenue chart, sales by category, top products, order status, and a full **Orders table** you can search, filter, sort, page through and export to CSV.

## How it is helpful
- **The most common real-world UI:** admin panels, analytics tools and CRMs all look like this. Building one gives you a template you can reuse for school, clubs or small businesses.
- **Learn to turn data into decisions:** KPIs compare *this period* with the *previous period*, so you can see if things are getting better or worse.
- **A complete table, done properly:** search, filters, sorting and pagination are skills almost every web job asks for.
- **Export your data:** the CSV opens in Excel or Google Sheets.

## How it works
1. **Sample data:** `makeData()` creates 520 fake orders across the last 180 days with a *seeded* random generator, so the numbers are the same every time. Recent days get more orders, so the shop looks like it is growing. Each order has `ago` (how many days ago), which makes date filtering easy.
2. **Period filter:** the "Last 7 / 30 / 90 days" menu keeps orders with `ago < range`. The *previous period* is the same length just before it (`range ≤ ago < 2 × range`).
3. **KPIs:** `stats()` totals the completed orders (revenue), counts all orders, divides for the average order, and calculates the refund rate. The change vs the previous period is `(now − before) ÷ before × 100`. For the refund rate, a *fall* is good, so the colour logic is reversed.
4. **Charts, drawn on canvas without a library:**
   - *Line chart:* one revenue value per day for this period and a dashed line for the previous one. "Nice" axis numbers come from the `nice()` helper. Hovering shows a cross-hair and a tooltip, found from the mouse position.
   - *Doughnut:* revenue per category, as angles in a circle.
   - *Top products and status bar:* simple HTML elements with percentage widths, which are easy and accessible.
   - All charts read their colours from CSS variables and redraw when you change the theme or resize the window.
5. **Orders table:** `filtered()` applies the search text, status chips and category, then sorts by the clicked column (text with `localeCompare`, numbers by subtraction). Clicking the same header again reverses the order. The page is the slice `list.slice(from, from + size)`, and the pagination buttons show the first, last and nearby pages with "…" between.
6. **Order drawer:** clicking a row slides in the details. You can change the status, which is saved as an *override* in `localStorage` and re-applied on the next visit. The KPIs and charts update at once.
7. **CSV export:** it exports *all* filtered rows, not only the visible page. Quotes are escaped, and values that start with `=`, `+`, `-` or `@` get a `'` in front, so spreadsheets cannot run them as formulas.
8. **Layout:** a CSS Grid with a sidebar that collapses to icons (and is remembered). On phones the sidebar becomes a slide-in menu. Two views (`#overview`, `#orders`) are chosen by the URL hash.
9. **Safe output:** all text uses `textContent`, never `innerHTML`.

## Build it in 5 steps
1. **Layout:** sidebar, top bar, cards, the dark and light themes.
2. **Data and KPIs:** generate orders, filter by period, calculate the KPI cards.
3. **Charts:** the line chart (with hover), the doughnut and the progress bars.
4. **Orders table:** render rows, then add search, filters, sorting and pagination one at a time.
5. **Extras:** the drawer with status change, CSV export, routing, collapsible sidebar.

## Challenges
- A "Customers" page that groups orders by customer and shows their total spend
- A date-range picker instead of the three fixed periods
- Select several rows with checkboxes and export only those
- Replace the fake data with a real CSV that you upload (the same idea as the Data Analyst project)
