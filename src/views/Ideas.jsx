import Sparkline from "../components/Sparkline.jsx";

export default function Ideas({ recommendations, tracked, toggleTrack, exits, flowByTicker }) {
  return (
    <div className="th-signals">
      <h3 className="th-signal-h">Conviction screen <span>ranked by congressional buying signal — a screen, not advice</span></h3>
      {recommendations.map((r, i) => (
        <div key={r.ticker} className="th-rec-card">
          <div className="th-rec-rank">{String(i + 1).padStart(2, "0")}</div>
          <div className="th-rec-main">
            <div className="th-rec-top">
              <span className="th-ticker th-ticker-lg">{r.ticker}</span>
              <span className="th-signal-co">{r.company}</span>
              <span className="th-rec-px">${r.price.toFixed(2)}
                <em className={r.chg1d >= 0 ? "pos" : "neg"}> {r.chg1d >= 0 ? "+" : ""}{r.chg1d}%</em>
              </span>
              <Sparkline data={r.spark} up={r.spark[r.spark.length - 1] >= r.spark[0]} />
              <button className={`th-follow ${tracked.has(r.ticker) ? "th-follow-on" : ""}`}
                      onClick={() => toggleTrack(r.ticker)}>
                {tracked.has(r.ticker) ? "Tracking" : "Track"}
              </button>
            </div>
            <div className="th-rec-score">
              <span className="th-rec-scorebar"><span style={{ width: `${Math.min(100, r.score * 8)}%` }} /></span>
              <span className="th-rec-scorenum">{r.score}</span>
            </div>
            <ul className="th-rec-why">
              {r.why.map((w, j) => <li key={j}>{w}</li>)}
            </ul>
          </div>
        </div>
      ))}

      {exits.length > 0 && (
        <>
          <h3 className="th-signal-h">Net selling <span>members are exiting these names</span></h3>
          {exits.map((s) => {
            const f = flowByTicker[s.ticker];
            return (
              <div key={s.ticker} className="th-signal-card th-signal-thin">
                <span className="th-side th-side-sell">SELL</span>
                <span className="th-ticker">{s.ticker}</span>
                <span className="th-signal-co">{s.company}</span>
                <span className="th-signal-note">{f.sells} sell{f.sells > 1 ? "s" : ""} vs {f.buys} buy{f.buys === 1 ? "" : "s"} on the tape</span>
                <span className={`th-rec-px ${s.chg1d >= 0 ? "" : ""}`} style={{ marginLeft: "auto" }}>
                  ${s.price.toFixed(2)} <em className={s.chg1d >= 0 ? "pos" : "neg"}>{s.chg1d >= 0 ? "+" : ""}{s.chg1d}%</em>
                </span>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
