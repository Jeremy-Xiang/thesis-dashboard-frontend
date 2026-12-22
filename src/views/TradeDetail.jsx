import { useState } from "react";
import { days } from "../data/legacy/selectors.js";
import { fmtDate, fmtMoney } from "../components/format.js";

const TODAY = new Date();

export default function TradeDetail({ trade, member, excess }) {
  const [portfolio, setPortfolio] = useState(10000);
  const [pct, setPct] = useState(2);
  const mid = (trade.sizeMin + trade.sizeMax) / 2;
  return (
    <div className="th-detail">
      <div className="th-detail-grid">
        <div>
          <div className="th-detail-k">Trade date</div>
          <div className="th-detail-v">{fmtDate(trade.tradeDate)}</div>
        </div>
        <div>
          <div className="th-detail-k">Disclosed</div>
          <div className="th-detail-v">{fmtDate(trade.filedDate)} ({days(trade.tradeDate, trade.filedDate)}d lag)</div>
        </div>
        <div>
          <div className="th-detail-k">{trade.ticker} since trade</div>
          <div className={`th-detail-v ${trade.retSince == null ? "" : trade.retSince >= 0 ? "pos" : "neg"}`}>
            {trade.retSince == null ? "—" : `${trade.retSince >= 0 ? "+" : ""}${trade.retSince}%`}
          </div>
        </div>
        <div>
          <div className="th-detail-k">SPY same period</div>
          <div className="th-detail-v">
            {trade.spySince == null ? "—" : `${trade.spySince >= 0 ? "+" : ""}${trade.spySince}%`}
          </div>
        </div>
        <div>
          <div className="th-detail-k">Excess return</div>
          <div className={`th-detail-v ${excess == null ? "" : excess >= 0 ? "pos" : "neg"}`}>
            {excess == null ? "—" : `${excess >= 0 ? "+" : ""}${excess}%`}
          </div>
        </div>
        <div>
          <div className="th-detail-k">Est. size midpoint</div>
          <div className="th-detail-v">{fmtMoney(mid)}</div>
        </div>
      </div>
      {trade.committeeNote && <div className="th-detail-note">⚑ {trade.committeeNote}</div>}
      {trade.docUrl && (
        <div className="th-detail-note">
          <a href={trade.docUrl} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>
            View original filing ↗
          </a>
        </div>
      )}
      <div className="th-mirror">
        <span className="th-detail-k">Mirror calculator</span>
        <label>Portfolio $
          <input type="number" value={portfolio} min={0}
                 onChange={(e) => setPortfolio(+e.target.value || 0)} />
        </label>
        <label>Allocation %
          <input type="number" value={pct} min={0} max={100} step={0.5}
                 onChange={(e) => setPct(+e.target.value || 0)} />
        </label>
        <span className="th-mirror-out">= {fmtMoney(Math.round(portfolio * pct / 100))} position</span>
        <span className="th-mirror-warn">
          You'd be entering {days(trade.tradeDate, TODAY)} days after {member.name.split(" ").slice(-1)[0]} did.
        </span>
      </div>
    </div>
  );
}
