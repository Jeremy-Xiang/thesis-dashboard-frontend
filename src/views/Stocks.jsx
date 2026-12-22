import { useState, useEffect } from "react";
import { fetchQuote, QUOTE_API } from "../data/legacy/api.js";
import Sparkline from "../components/Sparkline.jsx";
import { fmtDate, fmtMoney } from "../components/format.js";

export default function StocksPanel({ stocks, tracked, toggleTrack, flowByTicker, trades, memberById,
                       stockQuery, setStockQuery, openStock, setOpenStock,
                       setLiveQuotes }) {
  const [lookup, setLookup] = useState({ state: "idle", quote: null, sym: "" });
  const byTicker = Object.fromEntries(stocks.map((s) => [s.ticker, s]));

  /* Local matches across the loaded universe (bundled + already-discovered) */
  const q = stockQuery.trim().toLowerCase();
  const localResults = q
    ? stocks.filter((s) =>
        s.ticker.toLowerCase().includes(q) ||
        (s.company || "").toLowerCase().includes(q) ||
        (s.sector || "").toLowerCase().includes(q))
    : [];

  /* Debounced live lookup so search reaches ANY ticker, incl. new listings */
  useEffect(() => {
    const sym = stockQuery.trim().toUpperCase();
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    if (!sym || localResults.length > 0) { setLookup({ state: "idle", quote: null, sym: "" }); return; }
    let cancelled = false;
    setLookup({ state: "loading", quote: null, sym });
    const id = setTimeout(async () => {
      const quote = await fetchQuote(sym);
      if (cancelled) return;
      if (quote) {
        setLiveQuotes((prev) => ({ ...prev, [quote.ticker]: quote }));
        setLookup({ state: "found", quote, sym });
      } else {
        setLookup({ state: "notfound", quote: null, sym });
      }
    }, 450);
    return () => { cancelled = true; clearTimeout(id); };
  }, [stockQuery]); // eslint-disable-line

  /* Hydrate quotes for tracked tickers we don't have data for yet */
  useEffect(() => {
    [...tracked].filter((t) => !byTicker[t]).forEach(async (t) => {
      const quote = await fetchQuote(t);
      if (quote) setLiveQuotes((prev) => ({ ...prev, [quote.ticker]: quote }));
    });
  }, [tracked]); // eslint-disable-line

  const trackedStocks = [...tracked].map((t) => byTicker[t] || { ticker: t, pending: true });

  const row = (s) => {
    const f = flowByTicker[s.ticker];
    const open = openStock === s.ticker;
    const hasQuote = s.price != null;
    const tickerTrades = trades
      .filter((t) => t.ticker === s.ticker)
      .sort((a, b) => new Date(b.filedDate) - new Date(a.filedDate));
    return (
      <div key={s.ticker} className={`th-row-wrap ${open ? "th-row-open" : ""}`}>
        <div className="th-stockrow">
          <button className="th-stockrow-main" onClick={() => setOpenStock(open ? null : s.ticker)} aria-expanded={open}>
            <span className="th-ticker th-stock-ticker">{s.ticker}</span>
            <span className="th-stock-co">
              <span>{s.company || (s.pending ? "Awaiting quote…" : s.ticker)}</span>
              {s.sector && <span className="th-stock-sector">{s.sector}</span>}
            </span>
            {hasQuote && s.spark
              ? <Sparkline data={s.spark} up={s.spark[s.spark.length - 1] >= s.spark[0]} />
              : <span className="th-spark" />}
            <span className="th-stock-px">{hasQuote ? `$${s.price.toFixed(2)}` : "—"}</span>
            <span className={`th-cell-ret ${hasQuote && s.chg1d >= 0 ? "pos" : hasQuote ? "neg" : ""}`}>
              {hasQuote ? `${s.chg1d >= 0 ? "+" : ""}${s.chg1d}%` : ""}
            </span>
            <span className="th-stock-flow">
              {f ? <><span className="pos">{f.buys}B</span>/<span className="neg">{f.sells}S</span></>
                 : <span className="th-stock-noflow">no filings</span>}
            </span>
          </button>
          <button className={`th-follow ${tracked.has(s.ticker) ? "th-follow-on" : ""}`}
                  onClick={() => toggleTrack(s.ticker)}>
            {tracked.has(s.ticker) ? "Tracking" : "Track"}
          </button>
        </div>
        {open && (
          <div className="th-detail">
            {tickerTrades.length > 0 ? (
              <>
                <div className="th-detail-k" style={{ marginBottom: 8 }}>Congressional activity</div>
                {tickerTrades.map((t) => {
                  const m = memberById[t.memberId];
                  return (
                    <div key={t.id} className="th-stock-trade">
                      <span className={`th-side th-side-${t.side}`}>{t.side.toUpperCase()}</span>
                      <span className={`th-party th-party-${m.party}`}>{m.party}</span>
                      <span className="th-who-name">{m.name}</span>
                      <span className="th-cell-size">{fmtMoney(t.sizeMin)}–{fmtMoney(t.sizeMax)}</span>
                      <span className="th-cell-date">traded {fmtDate(t.tradeDate)} · filed {fmtDate(t.filedDate)}</span>
                      {t.committeeNote && <span className="th-flag">⚑</span>}
                    </div>
                  );
                })}
              </>
            ) : (
              <div className="th-signal-note">No congressional filings on the tape for {s.ticker} in the loaded window.</div>
            )}
          </div>
        )}
      </div>
    );
  };

  const typedSym = stockQuery.trim().toUpperCase();
  const canTrackTyped = typedSym && !tracked.has(typedSym);

  return (
    <>
      {/* ── Search any stock ──────────────────────────────────────────── */}
      <div className="th-stock-searchbar">
        <input
          className="th-search th-stock-search"
          placeholder="Search any stock — type a ticker (NVDA, COIN, any new listing)…"
          value={stockQuery}
          onChange={(e) => setStockQuery(e.target.value)}
          aria-label="Search any stock"
        />
        {QUOTE_API == null && (
          <span className="th-stock-hint">Live quotes activate once you wire QUOTE_API · any typed ticker is still trackable</span>
        )}
      </div>

      {q && (
        <>
          <div className="th-section-h">Results · {localResults.length + (lookup.state === "found" ? 1 : 0)}</div>
          {localResults.map(row)}
          {localResults.length === 0 && lookup.state === "loading" && (
            <div className="th-empty">Looking up “{lookup.sym}”…</div>
          )}
          {localResults.length === 0 && lookup.state === "found" && lookup.quote && row(lookup.quote)}
          {localResults.length === 0 && lookup.state === "notfound" && (
            <div className="th-lookup-miss">
              <span>No quote found for “{lookup.sym}” yet.</span>
              {canTrackTyped && (
                <button className="th-follow" onClick={() => toggleTrack(typedSym)}>
                  Track {typedSym} anyway
                </button>
              )}
            </div>
          )}
          {localResults.length > 0 && canTrackTyped && !byTicker[typedSym] && (
            <button className="th-track-typed" onClick={() => toggleTrack(typedSym)}>
              + Track {typedSym} directly
            </button>
          )}
        </>
      )}

      {/* ── Your tracked stocks (client-side, persists in this browser) ── */}
      <div className="th-track-header">
        <div className="th-section-h">Your tracked stocks · {trackedStocks.length}</div>
        <span className="th-track-sub">Saved in this browser</span>
      </div>
      {trackedStocks.map(row)}
      {trackedStocks.length === 0 && (
        <div className="th-empty">Nothing tracked yet. Search any ticker above and hit Track — your list is saved on this device.</div>
      )}
    </>
  );
}
