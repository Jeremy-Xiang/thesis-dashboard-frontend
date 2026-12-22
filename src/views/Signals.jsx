import FlowBar from "../components/FlowBar.jsx";
import Party from "../components/Party.jsx";
import { fmtDate, fmtMoney, NA } from "../components/format.js";

export default function Signals({ clusters, flow, memberById, followed, today }) {
  return (
    <div className="th-signals">
      <h3 className="th-signal-h">Cluster buys <span>2 or more members, same ticker, trades within 30 days</span></h3>
      {clusters.map((c) => (
        <div key={c.ticker} className="th-signal-card">
          <div className="th-signal-top">
            <span className="th-ticker th-ticker-lg">{c.ticker}</span>
            <span className="th-signal-co">{c.company}</span>
            <span className="th-signal-co">traded {fmtDate(c.from, today)} to {fmtDate(c.to, today)}</span>
            <span className="th-signal-size">
              {c.totalMin == null ? `size ${NA}` : `at least ${fmtMoney(c.totalMin)} combined`}
            </span>
          </div>
          <div className="th-signal-flow">
            <span className="th-signal-note">All loaded filings</span>
            <FlowBar buys={flow[c.ticker].buys} sells={flow[c.ticker].sells} others={flow[c.ticker].others} />
          </div>
          <div className="th-signal-members">
            {c.memberIds.map((id) => (
              <span key={id} className="th-chip">
                <Party party={memberById[id].party} />
                {memberById[id].name}{followed.has(id) ? " ★" : ""}
              </span>
            ))}
          </div>
        </div>
      ))}
      {clusters.length === 0 && <div className="th-empty">No cluster buys in the loaded filings.</div>}
    </div>
  );
}
