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

- The Tape opens with a disclosure lag field: one mark per filing row with a known lag, placed by days from trade to filing, with the 45 day line. Rows without a usable lag are counted underneath. Point at, tap or tab to a mark to read it; select it to open the row.
- Stocks and Signals show a buys against sells bar per ticker, counted from filing rows, with the numbers printed.
- The headline numbers flip once, when real data first arrives.
- The tab and filters are kept in the address (`?tab=stocks&side=buy`), so a view can be shared or reloaded. Tabs work with the arrow, Home and End keys.
- With reduced motion turned on, nothing animates.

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
