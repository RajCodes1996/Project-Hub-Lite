# 84 · Book Finder
**Skills:** `fetch()` with query strings, debounce, request cancelling, pagination, modal dialogs, localStorage.
**Level:** API & Data apps · **Files:** `index.html`, `style.css`, `app.js` · **API:** [Open Library](https://openlibrary.org/developers/api) (free, no key)

## What is it?
A search engine for books. Type a title, author or subject and browse covers from millions of books. Click a book for details and a description, and save favourites.

## How it is helpful
- **Find your next read:** search by title, author or subject, and sort by newest, oldest or top rated.
- **Explore:** click a subject tag in a book's details to find similar books.
- **Reading list:** the ♥ favourites are saved on your device and also work offline.
- **Real-world skill:** search-as-you-type, pagination and detail pages are the pattern of almost every website with a catalogue.
- **Good API manners:** you learn to cancel old requests, cache results and avoid flooding a free service.

## How it works
1. **Building the request:** `URLSearchParams` makes the query string safely. The "search by" menu decides the parameter name (`q`, `title`, `author` or `subject`). `fields=` asks the API for only the data we need, which keeps the response small and fast.
2. **Debounce:** typing waits 400 ms after the last key before searching, so it does not send a request for every letter.
3. **Cancelling old requests:** each new search calls `abort()` on the previous `AbortController`, so a slow old response can never overwrite a newer one. A 15-second timer aborts a request that takes too long, and that is reported as an error.
4. **Cache:** results are kept in a `Map` by URL, so going back to a page you saw is instant.
5. **Pagination:** the API returns `numFound` (the total). Pages = `ceil(total / 20)`, capped at 50. Prev and Next change `page` and search again.
6. **Covers:** the cover ID becomes an image URL. If a book has no cover, or the image fails, a coloured placeholder with the title is shown instead. Its colour comes from a hash of the title, so the same book always gets the same colour.
7. **Detail dialog:** uses the native `<dialog>`. The long description comes from a second request (`/works/…json`) only when you open a book. It can be a string or an object, so the code handles both.
8. **Favourites:** saved as small book objects in `localStorage`, so the favourites view needs no network.
9. **Safe output:** all text from the API is added with `textContent`, and links are only built if the book key matches the pattern `/works/OL…`.

## Build it in 5 steps
1. **Layout:** search bar, results grid, book cards.
2. **Fetch and render:** one search call, map the JSON, draw the cards, add loading and error states.
3. **Search features:** debounce, "search by", sort, abort and cache.
4. **Pagination and dialog:** page buttons, details, description request.
5. **Favourites and polish:** ♥ toggle, favourites view, cover placeholders.

## Challenges
- A "Load more" button or infinite scroll instead of page buttons
- Filter results by language or publish year
- Reading status per favourite (Want to read, Reading, Read)
- Export your favourites as a text list
