# 83 · Crypto Tracker
**Skills:** `fetch()` with real market data, sorting, filtering, canvas charts, rate limits, localStorage.
**Level:** API & Data apps · **Files:** `index.html`, `style.css`, `app.js` · **API:** [CoinGecko](https://www.coingecko.com/en/api) public API (free, no key)

## What is it?
A live cryptocurrency dashboard. It shows the top 50 coins with price, 24h and 7-day change, market cap and a tiny 7-day chart. Click a coin for a bigger interactive chart and more stats.

## How it is helpful
- **Market overview:** total market cap, top gainer and top loser tell you what the market is doing in a few seconds.
- **Your own list:** star coins to build a watchlist and filter to only those.
- **Your currency:** switch between USD, INR and EUR.
- **Real-world skill:** sortable data tables, live-updating data and charts are the base of every finance and analytics dashboard.
- **Lesson in APIs:** you handle rate limits and failed requests, as you must in real projects.
- **Safe to learn with:** it only *shows* prices. It is not financial advice and it does not trade.

## How it works
1. **One request, all the data:** the `coins/markets` endpoint with `sparkline=true` returns prices, changes, market cap and 168 hourly points for the 7-day chart.
2. **`getJSON()`:** adds a 12-second timeout and keeps the HTTP status on the error, so the code can tell a rate limit (`429`) from a network failure.
3. **Auto-refresh:** a 1-second timer counts down from 60. It pauses while the tab is hidden, and refreshes when you return if the data is old. After a `429` it waits 90 seconds.
4. **Price flash:** before replacing the data, old prices are saved by coin id. After the update, a cell whose price went up flashes green, down flashes red.
5. **Sorting:** one `KEYS` table says how to read each column. Clicking a header sorts by it; clicking again reverses. Missing values go last.
6. **Filtering:** the search box and the watchlist button both filter the same list before it is sorted and drawn.
7. **Sparklines:** `spark()` scales the prices between min and max and draws a line on a small canvas. Green if the week ended higher than it began, otherwise red. The canvas is drawn at 2× size so it stays sharp.
8. **Detail chart:** the same maths with axis labels, a gradient fill and a hover crosshair. The pointer position becomes a data index and the tooltip shows the time and price.
9. **Saved data:** the last result is stored, so the table appears instantly on the next visit and also works offline with a note.
10. **Safe output:** coin names are added with `textContent`, and image URLs are used only if they start with `https://`.

## Build it in 5 steps
1. **Fetch and table:** load the data and draw the rows.
2. **Formatting:** `Intl.NumberFormat` for prices, compact numbers for market cap, coloured percentages.
3. **Sort, search and watchlist.**
4. **Charts:** sparklines first, then the detail dialog with hover.
5. **Reliability:** auto-refresh, rate-limit handling, offline cache, currency switch.

## Challenges
- A portfolio: enter how much of each coin you own and see the total value
- Price alerts ("tell me when BTC is above 100,000")
- 24h / 7d / 30d / 1y range buttons on the detail chart (CoinGecko has a `market_chart` endpoint)
- Dark and light theme toggle
