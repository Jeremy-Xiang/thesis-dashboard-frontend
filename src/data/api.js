import { STOCKS } from "./reference.js";

/* ----------------------------------------------------------------------------
   LIVE STOCK LOOKUP
   ----------------------------------------------------------------------------
   Set QUOTE_API to your own quote endpoint so search covers ANY ticker,
   including new listings not in the bundled STOCKS array. Expected response:
     { ticker, company, sector, price, chg1d, spark:[...] }
   Recommended: a tiny Cloudflare Worker that proxies Finnhub/FMP (keeps your
   API key server-side and adds CORS headers). Example worker route:
     GET https://data.thesis.jeremyxiang.com/quote?ticker=NVDA
   If QUOTE_API is null or the fetch fails, lookup falls back to the bundled
   list, and any typed ticker can still be tracked as "awaiting quote".
--------------------------------------------------------------------------- */
export const QUOTE_API = null; // e.g. "https://data.thesis.jeremyxiang.com/quote"

export async function fetchQuote(ticker) {
  const sym = ticker.trim().toUpperCase();
  if (!sym) return null;
  if (QUOTE_API) {
    try {
      const r = await fetch(`${QUOTE_API}?ticker=${encodeURIComponent(sym)}`);
      if (r.ok) {
        const q = await r.json();
        if (q && q.price != null) return q;
      }
    } catch { /* fall through to bundled */ }
  }
  return STOCKS.find((s) => s.ticker === sym) || null;
}

export const API_BASE = import.meta.env.VITE_API_URL || "https://thesis-dashboard-api.onrender.com";
