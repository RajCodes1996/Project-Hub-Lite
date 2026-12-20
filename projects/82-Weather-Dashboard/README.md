# 82 · Weather Dashboard
**Skills:** `fetch()` and async/await, JSON, REST APIs, error handling, debounce, caching, responsive CSS.
**Level:** API & Data apps · **Files:** `index.html`, `style.css`, `app.js` · **API:** [Open-Meteo](https://open-meteo.com) (free, no key)

## What is it?
A weather app. Search any city in the world and see the current weather, the next 24 hours and a 7-day forecast. The background colour changes with the sky (sunny, night, rain, snow, storm…).

## How it is helpful
- **Plan your day:** hourly temperature and rain chance tell you when to go out or carry an umbrella.
- **Plan your week:** the 7-day view with temperature range bars shows warm and cold spells at a glance.
- **Works anywhere:** search by city name or use "My location".
- **Real-world skill:** almost every modern app talks to an API. This is the best first project to learn it.
- **Reliable:** if you go offline, it shows the last saved forecast instead of a blank page.
- **Free:** no API key, no sign-up.

## How it works
1. **Two API calls:**
   - *Geocoding* turns a city name into coordinates (`latitude`, `longitude`).
   - *Forecast* takes those coordinates and returns the current, hourly and daily data in one JSON response (`timezone=auto` gives times in the city's own time zone).
2. **`getJSON()`:** wraps `fetch` with a 10-second timeout (`AbortController`) and throws an error on a bad HTTP status, so every failure is handled in one `try/catch`.
3. **Search box:**
   - **Debounce:** waits 300 ms after typing stops, so it does not call the API on every key.
   - **Stale-response guard:** each search gets an id. If an older, slower response arrives late, it is ignored.
   - **Keyboard:** ↑ ↓ to move, Enter to choose, Esc to close.
4. **Weather codes:** the API returns a number (the WMO code, for example `61` = rain). A lookup table turns it into an emoji, a label and a "sky" theme for the background.
5. **Units:** data is kept in °C and km/h. The °C/°F toggle only changes how it is *displayed* (`temp()`, `spd()`), so no new request is needed.
6. **Next 24 hours:** find the first hourly entry that matches the city's current time, then take 24 entries.
7. **Range bars:** each day's bar starts at `(min − weekMin) / span` and is as wide as `(max − min) / span`.
8. **Saved data:** the last successful result and your recent cities are stored in `localStorage`. On failure the cached data is shown with an "offline" note.
9. **Safe output:** city names from the API are inserted with `textContent`, never as HTML.

## Build it in 5 steps
1. **Layout:** search bar, hero card, details tiles, hourly strip, daily list.
2. **Fetch:** `getJSON()`, then the forecast call for a fixed city. Show loading and error states.
3. **Render:** weather codes, hourly slice, daily range bars, unit toggle.
4. **Search:** the geocoding call with debounce, the suggestions list, keyboard support.
5. **Polish:** recent cities, "My location", offline cache, sky-based backgrounds.

## Challenges
- An air-quality card (Open-Meteo has a free air-quality API)
- A temperature line chart on canvas for the next 24 hours
- Favourite cities you can reorder
- Weather alerts, such as "rain starts at 4 pm"