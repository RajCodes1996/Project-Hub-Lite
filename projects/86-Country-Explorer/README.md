# 86 · Country Explorer
**Skills:** working with a JSON dataset, filtering and sorting, URL-hash routing, DOM building, image fallbacks.
**Level:** API & Data apps · **Files:** `index.html`, `style.css`, `app.js`, `data.js`

## What is it?
An atlas of 250 countries and territories. Browse flags, filter by region and population, sort by size or density, open a country page with details, and compare up to three countries side by side.

## How it is helpful
- **Learn geography:** flags, capitals, languages, currencies, calling codes and neighbours in one place.
- **See the world in numbers:** sort by population, area or density to find the biggest, smallest and most crowded countries.
- **Compare:** put countries next to each other and see the winner in each row, with proportional bars.
- **Real-world skill:** filters, sorting, multi-page navigation and shareable links are the base of most data websites.
- **Works offline:** all data is inside the project. Only the flag pictures need the internet.

## Why the data is inside the project (a real lesson)
The first version of this project used the free *REST Countries* API. In 2026 that service shut down its old versions and now needs an API key, so every app built on it stopped working. Free APIs can change or disappear at any time.

A good developer plans for this. Here the data is saved in `data.js` (built from the open `world-countries` dataset and World Bank population figures for 2025). The app is fast, works offline and cannot break because of someone else's server. A few territories have rounded population estimates, marked with **≈**.

## How it works
1. **Data file:** `data.js` defines one big array `COUNTRIES`. Each country is a small object: code, name, region, population, area, capital, languages, currencies, borders and more. It is loaded with a normal `<script>` tag, so it also works when you open the page straight from your computer.
2. **Lookup table:** `by[code]` maps a 3-letter code (like `IND`) to its country object, for instant access.
3. **Filtering:** `filtered()` keeps countries that match the region chip, the population range (a table of `[label, min, max]`) and the search text (name or capital). Then it sorts by name, population, area or density (population ÷ area).
4. **Show more:** only 24 cards are drawn at first, and the button adds 24 more, which keeps the page fast.
5. **Routing with the URL hash:**
   - `#` is the list, `#c-IND` is a country page, `#compare` is the comparison.
   - `route()` reads `location.hash` and shows the right section. The `hashchange` event runs it whenever the hash changes.
   - So the Back button works, every country has a link you can share, and the list remembers your scroll position.
6. **Flags with a fallback:** the flag image comes from flagcdn.com. If it cannot load, `onerror` swaps it for a box with the country code.
7. **Neighbours:** border codes (like `PAK`) are looked up in `by` and shown as clickable buttons.
8. **Compare:** pick up to 3 countries with the **+** button. Each row finds the highest value and colours it green, and a bar shows its size relative to the biggest.
9. **Safe output:** all text uses `textContent`, never `innerHTML`.

## Build it in 5 steps
1. **Data and layout:** `data.js`, then the grid of country cards.
2. **Filters and sort:** search, region chips, population range, sort menu.
3. **Router and detail page:** hash routes, back button, border links.
4. **Compare mode:** the selection bar and the comparison table.
5. **Polish:** show more, random country, flag fallback.

## Challenges
- A language filter ("show countries that speak Spanish")
- A flag quiz game using this same data
- Favourite countries saved in `localStorage`
- Load the data from your own `countries.json` file with `fetch()` instead of `data.js`
