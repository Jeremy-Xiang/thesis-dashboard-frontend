import { fmtMoney } from "../components/format.js";

export default function Signals({ clusters, memberById, followed, trades }) {
  return (
    <div className="th-signals">
      <h3 className="th-signal-h">Cluster buys <span>≥2 members, same ticker, 30-day window</span></h3>
      {clusters.map((c) => (
        <div key={c.ticker} className="th-signal-card">
          <div className="th-signal-top">
            <span className="th-ticker th-ticker-lg">{c.ticker}</span>
            <span className="th-signal-co">{c.company}</span>
            <span className="th-signal-size">≥ {fmtMoney(c.totalMin)} combined</span>
          </div>
          <div className="th-signal-members">
            {c.memberIds.map((id) => (
              <span key={id} className="th-chip">
                <span className={`th-party th-party-${memberById[id].party}`}>{memberById[id].party}</span>
                {memberById[id].name}{followed.has(id) ? " ★" : ""}
              </span>
            ))}
          </div>
        </div>
      ))}

      {trades.some((t) => t.committeeNote) && (
        <>
          <h3 className="th-signal-h">Committee-aligned trades <span>jurisdiction overlaps the sector traded</span></h3>
          {trades.filter((t) => t.committeeNote).map((t) => {
            const m = memberById[t.memberId];
            return (
              <div key={t.id} className="th-signal-card th-signal-thin">
                <span className={`th-side th-side-${t.side}`}>{t.side.toUpperCase()}</span>
                <span className="th-ticker">{t.ticker}</span>
                <span className="th-signal-co">{m.name}</span>
                <span className="th-signal-note">{t.committeeNote}</span>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
