import { useState, useMemo, useEffect } from "react";
import "./styles/app.css";
import useThesisData from "./data/legacy/useThesisData.js";
import * as select from "./data/legacy/selectors.js";
import Stat from "./components/Stat.jsx";
import { fmtMoney } from "./components/format.js";
import Tape from "./views/Tape.jsx";
import StocksPanel from "./views/Stocks.jsx";
import Members from "./views/Members.jsx";
import Signals from "./views/Signals.jsx";
import Ideas from "./views/Ideas.jsx";

const TODAY = new Date();

export default function ThesisApp() {
  const { members, trades, stocks, meta } = useThesisData();
  /* demo ids + live slug ids so the rail works with either data source */
  const [followed, setFollowed] = useState(
    new Set(["m2", "m3", "m7", "nancy-pelosi", "tommy-tuberville", "michael-mccaul"]));
  const [tracked, setTracked] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("thesis:tracked") || "null");
      if (Array.isArray(saved)) return new Set(saved);
    } catch { /* ignore */ }
    return new Set(["NVDA", "LMT", "PLTR"]);
  });
  useEffect(() => {
    try { localStorage.setItem("thesis:tracked", JSON.stringify([...tracked])); } catch { /* ignore */ }
  }, [tracked]);
  /* Quotes discovered via live search, keyed by ticker, merged with bundled STOCKS */
  const [liveQuotes, setLiveQuotes] = useState({});
  const [stockQuery, setStockQuery] = useState("");
  const [openStock, setOpenStock] = useState(null);
  const [tab, setTab] = useState("tape");
  const [query, setQuery] = useState("");
  const [sideFilter, setSideFilter] = useState("all");
  const [chamberFilter, setChamberFilter] = useState("all");
  const [followedOnly, setFollowedOnly] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const memberById = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members]);

  /* Bundled stocks + any tickers discovered through live search */
  const allStocks = useMemo(() => {
    const map = Object.fromEntries(stocks.map((s) => [s.ticker, s]));
    Object.values(liveQuotes).forEach((q) => { map[q.ticker] = { ...map[q.ticker], ...q }; });
    return Object.values(map);
  }, [stocks, liveQuotes]);

  const toggleFollow = (id) =>
    setFollowed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleTrack = (ticker) =>
    setTracked((prev) => {
      const next = new Set(prev);
      next.has(ticker) ? next.delete(ticker) : next.add(ticker);
      return next;
    });


  /* Per-ticker congressional flow over the loaded window */
  const flowByTicker = useMemo(() => select.flowByTicker(trades), [trades]);

  /* Recommendation screen: rank tickers by congressional conviction.
     This is a screen, not advice — the "why" list shows every input. */
  const recommendations = useMemo(
    () => select.recommend(allStocks, flowByTicker, fmtMoney, TODAY), [allStocks, flowByTicker]);
  const exits = useMemo(() => select.netSelling(allStocks, flowByTicker), [allStocks, flowByTicker]);
  const clusters = useMemo(() => select.clusters(trades, followed), [trades, followed]);

  const visibleTrades = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trades
      .filter((t) => {
        const m = memberById[t.memberId];
        if (sideFilter !== "all" && t.side !== sideFilter) return false;
        if (chamberFilter !== "all" && m.chamber !== chamberFilter) return false;
        if (followedOnly && !followed.has(t.memberId)) return false;
        if (q && !(t.ticker.toLowerCase().includes(q) || t.company.toLowerCase().includes(q) || m.name.toLowerCase().includes(q))) return false;
        return true;
      })
      .sort((a, b) => new Date(b.filedDate) - new Date(a.filedDate));
  }, [trades, query, sideFilter, chamberFilter, followedOnly, followed, memberById]);

  const medianLag = useMemo(() => select.medianLag(trades), [trades]);

  return (
    <div className="thesis-root">
      <div className="th-shell">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="th-header">
        <div className="th-wordmark">
          <span className="th-wordmark-plate">Thesis</span>
          <span className="th-tagline">congressional trading intelligence</span>
        </div>
        <div className="th-header-right">
          <input
            className="th-search"
            placeholder="Search ticker or member…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search trades"
          />
          <div className="th-fresh" title="Data pipeline status">
            <span className="th-fresh-dot" />
            {meta.freshness}
          </div>
        </div>
      </header>

      {/* ── Stat strip ──────────────────────────────────────────────────── */}
      <div className="th-stats">
        <Stat label="members tracked" value={meta.trackedMembers} />
        <Stat label="filings, last 7d" value={meta.filings7d} />
        <Stat label="active clusters" value={clusters.length} />
        <Stat label="median filing lag" value={`${medianLag}d`} note="of 45d allowed" />
      </div>

      <div className="th-body">
        {/* ── Following rail ────────────────────────────────────────────── */}
        <aside className="th-rail">
          <div className="th-rail-title">Following · {followed.size}</div>
          {members.filter((m) => followed.has(m.id)).map((m) => {
            const recent = trades.filter((t) => t.memberId === m.id).length;
            return (
              <button key={m.id} className="th-rail-card" onClick={() => { setQuery(m.name); setTab("tape"); }}>
                <span className={`th-party th-party-${m.party}`}>{m.party}</span>
                <span className="th-rail-name">{m.name}</span>
                <span className="th-rail-meta">
                  {recent} filings{m.stats.excessReturn1y != null && (
                    <> · <span className={m.stats.excessReturn1y >= 0 ? "pos" : "neg"}>
                      {m.stats.excessReturn1y >= 0 ? "+" : ""}{m.stats.excessReturn1y}% vs SPY
                    </span></>
                  )}
                </span>
              </button>
            );
          })}
          {followed.size === 0 && (
            <div className="th-rail-empty">Follow members from the Members tab to build your watch list.</div>
          )}
          {clusters.filter((c) => c.followedCount >= 2).map((c) => (
            <div key={c.ticker} className="th-cluster-alert">
              <strong>{c.followedCount} followed members</strong> bought {c.ticker} within 30 days
            </div>
          ))}
        </aside>

        {/* ── Main ──────────────────────────────────────────────────────── */}
        <main className="th-main">
          <nav className="th-tabs" role="tablist">
            {[["tape", "The Tape"], ["stocks", "Stocks"], ["members", "Members"], ["signals", "Signals"], ["ideas", "Ideas"]].map(([k, label]) => (
              <button key={k} role="tab" aria-selected={tab === k}
                className={`th-tab ${tab === k ? "th-tab-active" : ""}`} onClick={() => setTab(k)}>
                {label}
              </button>
            ))}
          </nav>


          {tab === "tape" && (
            <Tape
              sideFilter={sideFilter} setSideFilter={setSideFilter}
              chamberFilter={chamberFilter} setChamberFilter={setChamberFilter}
              followedOnly={followedOnly} setFollowedOnly={setFollowedOnly}
              visibleTrades={visibleTrades} memberById={memberById}
              expanded={expanded} setExpanded={setExpanded}
            />
          )}

          {tab === "stocks" && (
            <StocksPanel
              stocks={allStocks}
              tracked={tracked}
              toggleTrack={toggleTrack}
              flowByTicker={flowByTicker}
              trades={trades}
              memberById={memberById}
              stockQuery={stockQuery}
              setStockQuery={setStockQuery}
              openStock={openStock}
              setOpenStock={setOpenStock}
              liveQuotes={liveQuotes}
              setLiveQuotes={setLiveQuotes}
            />
          )}

          {tab === "ideas" && (
            <Ideas recommendations={recommendations} tracked={tracked} toggleTrack={toggleTrack}
                   exits={exits} flowByTicker={flowByTicker} />
          )}

          {tab === "members" && (
            <Members members={members} followed={followed} toggleFollow={toggleFollow} />
          )}

          {tab === "signals" && (
            <Signals clusters={clusters} memberById={memberById} followed={followed} trades={trades} />
          )}
        </main>
      </div>

      <footer className="th-foot">
        Disclosures sourced from House &amp; Senate financial disclosure filings under the STOCK Act.
        Sizes are reported ranges, not exact amounts. Nothing here is investment advice.
      </footer>
      </div>
    </div>
  );
}
