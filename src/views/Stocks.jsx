import { useState } from "react";
import FollowButton from "../components/FollowButton.jsx";
import Party from "../components/Party.jsx";
import Side from "../components/Side.jsx";
import { fmtDate, fmtSize, plural } from "../components/format.js";

export default function Stocks({ flow, trades, memberById, tracked, toggleTrack, today }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);

  const all = Object.values(flow).sort((a, b) =>
    (b.lastFiled || "").localeCompare(a.lastFiled || "") || a.ticker.localeCompare(b.ticker));
  const q = query.trim().toLowerCase();
  const results = q
    ? all.filter((s) => s.ticker.toLowerCase().includes(q) || (s.company || "").toLowerCase().includes(q))
    : [];
  const typed = query.trim().toUpperCase();
  const canTrackTyped = /^[A-Z0-9][A-Z0-9./-]{0,9}$/.test(typed) && !flow[typed] && !tracked.has(typed);

  const row = (ticker, section) => {
    const s = flow[ticker];
    const key = `${section}:${ticker}`;
    const isOpen = open === key;
    const list = trades.filter((t) => t.ticker === ticker)
      .sort((a, b) => (b.filedDate || "").localeCompare(a.filedDate || ""));
    return (
      <div key={key} className={`th-row-wrap ${isOpen ? "th-row-open" : ""}`}>
        <div className="th-stockrow">
          <button type="button" className="th-stockrow-main" aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : key)}>
            <span className="th-ticker th-stock-ticker">{ticker}</span>
            <span className="th-stock-co">
              <span>{s?.company}</span>
              {!s && <span className="th-stock-noflow">No filings in the last 120 days</span>}
            </span>
            {s && (
              <>
                <span className="th-stock-flow">
                  <span className="pos">{plural(s.buys, "buy")}</span>{" / "}
                  <span className="neg">{plural(s.sells, "sell")}</span>
                  {s.others > 0 && ` / ${s.others} other`}
                </span>
                <span className="th-stock-members">{plural(s.members, "member")}</span>
                <span className="th-stock-last">filed {fmtDate(s.lastFiled, today)}</span>
              </>
            )}
          </button>
          <FollowButton on={tracked.has(ticker)} onClick={() => toggleTrack(ticker)} label="Track" onLabel="Tracking" />
        </div>
        {isOpen && (
          <div className="th-detail">
            {list.map((t) => {
              const m = memberById[t.memberId];
              return (
                <div key={t.id} className="th-stock-trade">
                  <Side trade={t} />
                  <Party party={m.party} />
                  <span className="th-who-name">{m.name}</span>
                  <span className="th-cell-size">{fmtSize(t)}</span>
                  <span className="th-cell-date">
                    traded {fmtDate(t.tradeDate, today)} · filed {fmtDate(t.filedDate, today)}
                  </span>
                </div>
              );
            })}
            {!list.length && <div className="th-signal-note">No filings in the last 120 days for {ticker}.</div>}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <input className="th-search th-stock-search" placeholder="Search tickers in the feed…"
             value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search tickers in the feed" />

      {q && (
        <>
          <div className="th-section-h">Results · {results.length}</div>
          {results.map((s) => row(s.ticker, "result"))}
          {results.length === 0 && <div className="th-empty">No filings in the last 120 days match “{query.trim()}”.</div>}
          {canTrackTyped && (
            <button type="button" className="th-track-typed" onClick={() => toggleTrack(typed)}>+ Track {typed}</button>
          )}
        </>
      )}

      <div className="th-track-header">
        <div className="th-section-h">Your tracked stocks · {tracked.size}</div>
        <span className="th-track-sub">Saved in this browser</span>
      </div>
      {[...tracked].map((t) => row(t, "tracked"))}
      {tracked.size === 0 && <div className="th-empty">Nothing tracked yet.</div>}

      <div className="th-section-h">All tickers in the feed · {all.length}</div>
      {all.map((s) => row(s.ticker, "all"))}
    </>
  );
}
