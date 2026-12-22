import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./styles/app.css";
import useThesisData from "./data/useThesisData.js";
import useStoredSet from "./data/useStoredSet.js";
import { todayISO } from "./data/dates.js";
import * as select from "./data/selectors.js";
import Stat from "./components/Stat.jsx";
import Party from "./components/Party.jsx";
import FeedStatus from "./components/FeedStatus.jsx";
import FeedPlaceholder from "./components/FeedPlaceholder.jsx";
import Tabs from "./components/Tabs.jsx";
import Loom from "./components/Loom.jsx";
import { TABS, parseView, writeView } from "./components/urlState.js";
import { fmtDate, NA, plural } from "./components/format.js";
import Tape from "./views/Tape.jsx";
import Stocks from "./views/Stocks.jsx";
import Members from "./views/Members.jsx";
import Signals from "./views/Signals.jsx";
import Ideas from "./views/Ideas.jsx";

export default function ThesisApp() {
  const feed = useThesisData();
  const { status, trades, members, skippedCount } = feed;
  const hasData = status === "live" || status === "stale";
  const today = todayISO();

  const [followed, toggleFollow] = useStoredSet("thesis:followed");
  const [tracked, toggleTrack] = useStoredSet("thesis:tracked");
  const [initial] = useState(() => parseView(window.location.search));
  const [tab, setTab] = useState(initial.tab);
  const [query, setQuery] = useState(initial.q);
  const [sideFilter, setSideFilter] = useState(initial.side);
  const [chamberFilter, setChamberFilter] = useState(initial.chamber);
  const [followedOnly, setFollowedOnly] = useState(initial.following);
  const [stockQuery, setStockQuery] = useState(initial.stock);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const search = writeView(window.location.search,
      { tab, q: query, side: sideFilter, chamber: chamberFilter, following: followedOnly, stock: stockQuery });
    /* Safari throws if this is called very often. The view still works then. */
    try {
      window.history.replaceState(null, "", `${window.location.pathname}${search}${window.location.hash}`);
    } catch { /* keep the previous address */ }
  }, [tab, query, sideFilter, chamberFilter, followedOnly, stockQuery]);

  const memberById = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members]);
  const flow = useMemo(() => select.flowByTicker(trades), [trades]);
  const clusters = useMemo(() => select.clusters(trades), [trades]);
  const ranked = useMemo(() => select.rankTickers(trades, today), [trades, today]);
  const selling = useMemo(() => select.netSelling(trades), [trades]);
  const medianLag = useMemo(() => select.medianLag(trades), [trades]);

  const visibleTrades = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trades
      .filter((t) => {
        const m = memberById[t.memberId];
        if (sideFilter !== "all" && t.side !== sideFilter) return false;
        if (chamberFilter !== "all" && m.chamber !== chamberFilter) return false;
        if (followedOnly && !followed.has(t.memberId)) return false;
        if (q && !(t.ticker.toLowerCase().includes(q) || (t.company || "").toLowerCase().includes(q) || m.name.toLowerCase().includes(q))) return false;
        return true;
      })
      .sort((a, b) => (b.filedDate || "").localeCompare(a.filedDate || ""));
  }, [trades, query, sideFilter, chamberFilter, followedOnly, followed, memberById]);

  /* The loom keeps every thread on one scale and lights the rows the filters keep. */
  const filtering = query.trim() !== "" || sideFilter !== "all" || chamberFilter !== "all" || followedOnly;
  const activeIds = useMemo(() => (filtering ? new Set(visibleTrades.map((t) => t.id)) : null), [filtering, visibleTrades]);

  /* Open the row behind a thread: switch to the tape, expand it, then move focus to it. */
  const wanted = useRef(null);
  const openRow = useCallback((id) => {
    wanted.current = id;
    setTab("tape");
    setExpanded(id);
  }, []);
  useEffect(() => {
    if (!wanted.current || tab !== "tape" || expanded !== wanted.current) return;
    const row = document.querySelector(`[data-trade="${CSS.escape(wanted.current)}"]`);
    wanted.current = null;
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "center" });
  }, [tab, expanded]);

  const followedHere = members.filter((m) => followed.has(m.id));
  const followedMissing = [...followed].filter((id) => !memberById[id]);

  return (
    <div className="thesis-root">
      <div className="th-night"><div className="th-shell">
        <header className={`th-header ${hasData && trades.length > 0 ? "th-header-alone" : ""}`}>
          <div className="th-wordmark">
            <span className="th-wordmark-plate">Thesis</span>
            <span className="th-tagline">what Congress traded, and when the public found out</span>
          </div>
          <div className="th-header-right">
            {hasData && (
              <input className="th-search" placeholder="Search ticker or member…" value={query}
                     onChange={(e) => { setQuery(e.target.value); setTab("tape"); }} aria-label="Search trades" />
            )}
            <FeedStatus {...feed} today={today} />
          </div>
        </header>
      </div></div>
      {hasData && trades.length > 0 && <Loom trades={trades} active={activeIds} onOpen={openRow} today={today} />}
      <div className="th-shell">

        {!hasData ? (
          <main className="th-main"><FeedPlaceholder status={status} retry={feed.retry} /></main>
        ) : (
          <>
            {trades.length > 0 && <div className="th-stats">
              <Stat label="members in feed" value={members.length} />
              <Stat label="transactions filed, last 7 days" value={select.filedWithin(trades, today, 7)} />
              <Stat label="tickers with a cluster" value={clusters.length} />
              <Stat label="median filing lag" value={medianLag == null ? NA : `${medianLag}d`} note="of 45d allowed" />
            </div>}
            {skippedCount > 0 && (
              <div className="th-notice">{plural(skippedCount, "row")} not shown (missing ticker or member name).</div>
            )}

            {trades.length === 0 ? (
              <main className="th-main"><div className="th-state">The feed returned no filings to show.</div></main>
            ) : (
              <div className="th-body">
                <aside className={`th-rail ${followed.size === 0 ? "th-rail-bare" : ""}`}>
                  <div className="th-rail-title">Following {followedHere.length}</div>
                  {followedHere.map((m) => (
                    <button type="button" key={m.id} className="th-rail-card" onClick={() => { setQuery(m.name); setTab("tape"); }}>
                      <Party party={m.party} />
                      <span className="th-rail-name">{m.name}</span>
                      <span className="th-rail-meta">{plural(trades.filter((t) => t.memberId === m.id).length, "transaction")}</span>
                    </button>
                  ))}
                  {followed.size === 0 && (
                    <div className="th-rail-empty">Follow members from the Members tab to build your watch list.</div>
                  )}
                  {followedMissing.length > 0 && (
                    <div className="th-rail-empty">
                      {plural(followedMissing.length, "followed member")} with nothing in this feed.{" "}
                      <button type="button" className="th-btn" onClick={() => followedMissing.forEach(toggleFollow)}>Unfollow</button>
                    </div>
                  )}
                  {clusters.map((c) => {
                    const n = c.memberIds.filter((id) => followed.has(id)).length;
                    return n >= 2 && (
                      <div key={c.ticker} className="th-cluster-alert">
                        <strong>{n} followed members</strong> bought {c.ticker} between {fmtDate(c.from, today)} and {fmtDate(c.to, today)}
                      </div>
                    );
                  })}
                </aside>

                <main className="th-main">
                  <Tabs tabs={TABS} value={tab} onChange={setTab} />

                  {TABS.map(([k]) => (
                    <div key={k} role="tabpanel" id={`panel-${k}`} aria-labelledby={`tab-${k}`} hidden={tab !== k} tabIndex={0}>
                    {k === tab && k === "tape" && (
                      <Tape
                        sideFilter={sideFilter} setSideFilter={setSideFilter}
                        chamberFilter={chamberFilter} setChamberFilter={setChamberFilter}
                        followedOnly={followedOnly} setFollowedOnly={setFollowedOnly}
                        visibleTrades={visibleTrades} memberById={memberById}
                        expanded={expanded} setExpanded={setExpanded} today={today}
                      />
                    )}
                    {k === tab && k === "stocks" && (
                      <Stocks query={stockQuery} setQuery={setStockQuery} flow={flow} trades={trades} memberById={memberById}
                              tracked={tracked} toggleTrack={toggleTrack} today={today} />
                    )}
                    {k === tab && k === "members" && (
                      <Members members={members} trades={trades} followed={followed}
                               toggleFollow={toggleFollow} today={today} />
                    )}
                    {k === tab && k === "signals" && (
                      <Signals clusters={clusters} flow={flow} memberById={memberById} followed={followed} today={today} />
                    )}
                    {k === tab && k === "ideas" && (
                      <Ideas ranked={ranked} selling={selling} tracked={tracked} toggleTrack={toggleTrack} today={today} />
                    )}
                    </div>
                  ))}
                </main>
              </div>
            )}
          </>
        )}

        <footer className="th-foot">
          Disclosures come from a feed of House and Senate filings under the STOCK Act.
          Sizes are reported ranges, not exact amounts. Party, state and company names come from a
          hand maintained list in this site and may be out of date. Nothing here is investment advice.
        </footer>
      </div>
    </div>
  );
}
