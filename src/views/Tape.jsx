import LagField from "../components/LagField.jsx";
import Seg from "../components/Seg.jsx";
import LagBar from "../components/LagBar.jsx";
import Party from "../components/Party.jsx";
import Side from "../components/Side.jsx";
import { fmtDate, fmtSize, NA } from "../components/format.js";
import TradeDetail from "./TradeDetail.jsx";

export default function Tape({ sideFilter, setSideFilter, chamberFilter, setChamberFilter, followedOnly,
  setFollowedOnly, visibleTrades, memberById, expanded, setExpanded, today }) {
  /* Open the row behind a mark and put keyboard focus on it. */
  const openRow = (id) => {
    setExpanded(id);
    const row = document.querySelector(`[data-trade="${CSS.escape(id)}"]`);
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "center" });
  };

  return (
    <>
      <div className="th-filters">
        <Seg value={sideFilter} onChange={setSideFilter}
             options={[["all", "All"], ["buy", "Buys"], ["sell", "Sells"], ["other", "Other"]]} />
        <Seg value={chamberFilter} onChange={setChamberFilter}
             options={[["all", "Both chambers"], ["House", "House"], ["Senate", "Senate"]]} />
        <label className="th-check">
          <input type="checkbox" checked={followedOnly} onChange={(e) => setFollowedOnly(e.target.checked)} />
          Following only
        </label>
      </div>

      {visibleTrades.length > 0 && <LagField trades={visibleTrades} onOpen={openRow} today={today} />}

      <div className="th-legend">
        <span>filed</span><span>member / security</span>
        <span>filing lag: trade to disclosure (45d window)</span>
        <span>reported size</span>
      </div>

      {visibleTrades.map((t) => {
        const m = memberById[t.memberId];
        const open = expanded === t.id;
        return (
          <div key={t.id} className={`th-row-wrap ${open ? "th-row-open" : ""}`}>
            <button type="button" className="th-row" data-trade={t.id} onClick={() => setExpanded(open ? null : t.id)} aria-expanded={open}>
              <span className="th-cell-date th-row-filed"><span className="th-filed-word">filed </span>{fmtDate(t.filedDate, today)}</span>
              <span className="th-cell-who">
                <Party party={m.party} />
                <span className="th-who-text">
                  <span className="th-who-name">{m.name}</span>
                  <Side trade={t} />
                  <span className="th-ticker">{t.ticker}</span>
                  {t.late && <span className="th-flag" title="Filed more than 45 days after the trade date">⚑ over 45d</span>}
                </span>
              </span>
              <span className="th-cell-lag">
                {t.lagDays == null
                  ? <span className="th-lag-na">lag {NA}</span>
                  : <><LagBar lag={t.lagDays} /><span className="th-lag-num">{t.lagDays}d</span></>}
              </span>
              <span className="th-cell-size">{fmtSize(t)}</span>
            </button>
            {open && <TradeDetail trade={t} today={today} />}
          </div>
        );
      })}
      {visibleTrades.length === 0 && (
        <div className="th-empty">No filings match these filters. Clear a filter to see more of the tape.</div>
      )}
    </>
  );
}
