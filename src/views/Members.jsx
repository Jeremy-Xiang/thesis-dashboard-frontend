export default function Members({ members, followed, toggleFollow }) {
  return (
    <div className="th-member-grid">
      {[...members].sort((a, b) =>
        ((b.stats.excessReturn1y ?? -1e9) - (a.stats.excessReturn1y ?? -1e9)) ||
        (b.stats.trades90d - a.stats.trades90d)).map((m) => (
        <div key={m.id} className="th-member-card">
          <div className="th-member-top">
            <span className={`th-party th-party-${m.party}`}>{m.party}</span>
            <div>
              <div className="th-member-name">{m.name}</div>
              <div className="th-member-sub">{m.chamber} · {m.state}</div>
            </div>
            <button className={`th-follow ${followed.has(m.id) ? "th-follow-on" : ""}`}
                    onClick={() => toggleFollow(m.id)}>
              {followed.has(m.id) ? "Following" : "Follow"}
            </button>
          </div>
          <div className="th-member-stats">
            <div>{m.stats.excessReturn1y != null
              ? <b className={m.stats.excessReturn1y >= 0 ? "pos" : "neg"}>
                  {m.stats.excessReturn1y >= 0 ? "+" : ""}{m.stats.excessReturn1y}%</b>
              : <b>—</b>}<i>vs SPY, 1y</i></div>
            <div><b>{m.stats.winRate != null ? `${m.stats.winRate}%` : "—"}</b><i>win rate</i></div>
            <div><b>{m.stats.trades90d}</b><i>trades, 90d</i></div>
          </div>
          {m.committees.length > 0 && (
            <div className="th-committees">{m.committees.join(" · ")}</div>
          )}
        </div>
      ))}
    </div>
  );
}
