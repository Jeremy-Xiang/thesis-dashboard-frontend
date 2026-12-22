import { days } from "../data/legacy/selectors.js";
import Seg from "../components/Seg.jsx";
import LagBar from "../components/LagBar.jsx";
import { fmtDate, fmtMoney } from "../components/format.js";
import TradeDetail from "./TradeDetail.jsx";

export default function Tape({ sideFilter, setSideFilter, chamberFilter, setChamberFilter, followedOnly,
  setFollowedOnly, visibleTrades, memberById, expanded, setExpanded }) {
  return (
    <>
      <div className="th-filters">
        <Seg value={sideFilter} onChange={setSideFilter}
             options={[["all", "All"], ["buy", "Buys"], ["sell", "Sells"]]} />
        <Seg value={chamberFilter} onChange={setChamberFilter}
             options={[["all", "Both chambers"], ["House", "House"], ["Senate", "Senate"]]} />
        <label className="th-check">
          <input type="checkbox" checked={followedOnly} onChange={(e) => setFollowedOnly(e.target.checked)} />
          Following only
        </label>
      </div>

      <div className="th-legend">
        <span>filed</span><span>member / security</span>
        <span className="th-legend-lag">filing lag — trade date → disclosure (45d window)</span>
        <span>est. size</span><span>vs SPY</span>
      </div>

      {visibleTrades.map((t) => {
        const m = memberById[t.memberId];
        const lag = days(t.tradeDate, t.filedDate);
        const excess = t.retSince != null && t.spySince != null
          ? +(t.retSince - t.spySince).toFixed(1) : null;
        const open = expanded === t.id;
        return (
          <div key={t.id} className={`th-row-wrap ${open ? "th-row-open" : ""}`}>
            <button className="th-row" onClick={() => setExpanded(open ? null : t.id)} aria-expanded={open}>
              <span className="th-cell-date">{fmtDate(t.filedDate)}</span>
              <span className="th-cell-who">
                <span className={`th-party th-party-${m.party}`}>{m.party}</span>
                <span className="th-who-text">
                  <span className="th-who-name">{m.name}</span>
                  <span className={`th-side th-side-${t.side}`}>{t.side === "buy" ? "BUY" : "SELL"}</span>
                  <span className="th-ticker">{t.ticker}</span>
                  {t.committeeNote && <span className="th-flag" title={t.committeeNote}>⚑ committee</span>}
                  {t.late && <span className="th-flag" title="Filed beyond the 45-day STOCK Act window">⚑ late</span>}
                </span>
              </span>
              <span className="th-cell-lag">
                <LagBar lag={lag} />
                <span className="th-lag-num">{lag}d</span>
              </span>
              <span className="th-cell-size">{fmtMoney(t.sizeMin)}–{fmtMoney(t.sizeMax)}</span>
              <span className={`th-cell-ret ${excess == null ? "" : excess >= 0 ? "pos" : "neg"}`}>
                {excess == null ? "—" : `${excess >= 0 ? "+" : ""}${excess}%`}
              </span>
            </button>
            {open && <TradeDetail trade={t} member={m} excess={excess} />}
          </div>
        );
      })}
      {visibleTrades.length === 0 && (
        <div className="th-empty">No filings match these filters. Clear a filter to see more of the tape.</div>
      )}
    </>
  );
}
