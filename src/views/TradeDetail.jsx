import { useState } from "react";
import { dayDiff } from "../data/dates.js";
import { fmtDate, fmtSize, NA, plural } from "../components/format.js";

export default function TradeDetail({ trade, today }) {
  const [portfolio, setPortfolio] = useState("");
  const [pct, setPct] = useState("");
  const since = dayDiff(trade.tradeDate, today);
  const facts = [
    ["Trade date", fmtDate(trade.tradeDate, today)],
    ["Disclosed", fmtDate(trade.filedDate, today)],
    ["Filing lag", trade.lagDays == null ? NA : plural(trade.lagDays, "day")],
    ["Reported size", fmtSize(trade)],
    ["Transaction as filed", trade.rawSide],
  ];
  return (
    <div className="th-detail">
      <div className="th-detail-grid">
        {facts.map(([k, v]) => (
          <div key={k}>
            <div className="th-detail-k">{k}</div>
            <div className="th-detail-v">{v}</div>
          </div>
        ))}
      </div>
      {trade.docUrl && (
        <div className="th-detail-note">
          <a href={trade.docUrl} target="_blank" rel="noreferrer">View original filing ↗</a>
        </div>
      )}
      <div className="th-mirror">
        <span className="th-detail-k">Mirror calculator (your inputs)</span>
        <label>Portfolio $
          <input type="number" value={portfolio} min={0}
                 onChange={(e) => setPortfolio(e.target.value)} />
        </label>
        <label>Allocation %
          <input type="number" value={pct} min={0} max={100} step={0.5}
                 onChange={(e) => setPct(e.target.value)} />
        </label>
        {portfolio !== "" && pct !== "" && (
          <span className="th-mirror-out">= ${Math.round(portfolio * pct / 100).toLocaleString("en-US")} position</span>
        )}
        {since != null && since >= 0 && (
          <span className="th-mirror-warn">
            {trade.memberName}'s trade was {plural(since, "day")} ago.
          </span>
        )}
      </div>
    </div>
  );
}
