import FollowButton from "../components/FollowButton.jsx";
import { fmtDate, fmtMoney, plural } from "../components/format.js";

const reasons = (r, today) => [
  r.cluster && `Cluster: ${r.cluster.households} separate buyers between ${fmtDate(r.cluster.from, today)} and ${fmtDate(r.cluster.to, today)}`,
  `Net buying +${r.net} (${plural(r.buys, "buy")} / ${plural(r.sells, "sell")})`,
  r.totalMin >= 100000 && `Reported buy sizes total at least ${fmtMoney(r.totalMin)}`,
  r.recentDays != null && `Most recent filing ${plural(r.recentDays, "day")} ago`,
].filter(Boolean);

export default function Ideas({ ranked, selling, tracked, toggleTrack, today }) {
  return (
    <div className="th-signals">
      <h3 className="th-signal-h">Conviction screen <span>ranked by congressional buying, a screen and not advice</span></h3>
      {ranked.map((r, i) => (
        <div key={r.ticker} className="th-rec-card">
          <div className="th-rec-rank">{String(i + 1).padStart(2, "0")}</div>
          <div className="th-rec-main">
            <div className="th-rec-top">
              <span className="th-ticker th-ticker-lg">{r.ticker}</span>
              <span className="th-signal-co">{r.company}</span>
              <FollowButton on={tracked.has(r.ticker)} onClick={() => toggleTrack(r.ticker)} label="Track" onLabel="Tracking" />
            </div>
            <div className="th-rec-score">
              <span className="th-rec-scorebar"><span style={{ width: `${Math.min(100, r.score * 8)}%` }} /></span>
              <span className="th-rec-scorenum">score {r.score}</span>
            </div>
            <ul className="th-rec-why">
              {reasons(r, today).map((w) => <li key={w}>{w}</li>)}
            </ul>
          </div>
        </div>
      ))}
      {ranked.length === 0 && <div className="th-empty">No ticker has more buys than sells in the loaded filings.</div>}

      {selling.length > 0 && (
        <>
          <h3 className="th-signal-h">Net selling <span>more sells than buys</span></h3>
          {selling.map((s) => (
            <div key={s.ticker} className="th-signal-card th-signal-thin">
              <span className="th-side th-side-sell">SELL</span>
              <span className="th-ticker">{s.ticker}</span>
              <span className="th-signal-co">{s.company}</span>
              <span className="th-signal-note">{plural(s.sells, "sell")} vs {plural(s.buys, "buy")} on the tape</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
