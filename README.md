# Thesis

A tracker for stock trades disclosed by members of the U.S. Senate and House under the STOCK Act. Built with React and Vite.

## Data

The app makes one request on every page load:

`GET {VITE_API_URL}/api/flow/congress?days=120&all_tickers=true`

`VITE_API_URL` defaults to `https://thesis-dashboard-api.onrender.com`. The backend is not part of this repository.

- The request bypasses the browser cache and no response is saved between visits.
- It repeats every 15 minutes while the page is open, and on demand with Refresh.
- A failed request is retried for about 90 seconds, then an error with a Retry button is shown.
- If a later refresh fails, the rows already on screen stay, labelled with the time they were fetched.
- "checked" is when this browser fetched the feed. A "data as of" date appears only if the response has an `as_of` field.
- There is no demo data. Missing values show as `n/a`.

Party, state and company names come from a hand maintained list in `src/data/reference.js`, not from the filings.

## Views

- The page opens with the disclosure loom. Every filing row with a known lag is one thread, from its trade date on the top rail to its filing date on the bottom rail. The upright line marks one day and crosses exactly the trades made by the end of that day and not yet filed, so the headline count is the number of threads it crosses. The dashed guide shows 45 days from that day. Rows without a usable lag are counted underneath, never drawn.
- The line first rests on the day with the most trades waiting. Drag it, or focus it and use the arrow keys: left and right move a day, Page Up and Page Down a week, up and down step through the trades on the line, Enter opens the row. A mouse click on a bead opens its row; a tap selects it and shows an Open row button.
- Search and the tape filters light the matching threads and recount. The day scale never changes with filters.
- The loom is a 2D canvas with no library. Threads at rest are painted once and reused, and nothing is drawn while the line is still.
- Stocks and Signals show a buys against sells bar per ticker, counted from filing rows, with the numbers printed.
- The headline numbers flip once, when real data first arrives.
- The tab and filters are kept in the address (`?tab=stocks&side=buy`), so a view can be shared or reloaded. Tabs work with the arrow, Home and End keys.
- With reduced motion turned on, nothing animates: the line jumps, and threads do not ring.

## Limits

- No prices or returns.
- Sizes are the reported ranges. Totals add the lower bounds.
- Lag counts calendar days from trade date to filing date. "over 45d" is that count, not a legal finding of lateness.
- A cluster is two or more households buying one ticker with trade dates at most 30 days apart. Only the most recent cluster per ticker is shown.
- Amended or repeated filings are not merged.
- Followed members and tracked tickers are stored in your browser only.

## Run and test

```sh
npm ci
npm run dev       # local server
npm test          # unit tests
npm run lint
npm run build     # output in dist/
```
