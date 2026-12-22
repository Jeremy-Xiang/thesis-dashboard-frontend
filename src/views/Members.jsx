import FollowButton from "../components/FollowButton.jsx";
import Party from "../components/Party.jsx";
import { NA } from "../components/format.js";
import { filedWithin } from "../data/selectors.js";

export default function Members({ members, trades, followed, toggleFollow, today }) {
  const cards = members
    .map((m) => {
      const own = trades.filter((t) => t.memberId === m.id);
      return {
        ...m,
        total: own.length,
        recent: filedWithin(own, today, 90),
        buys: own.filter((t) => t.side === "buy").length,
        sells: own.filter((t) => t.side === "sell").length,
      };
    })
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  return (
    <div className="th-member-grid">
      {cards.map((m) => (
        <div key={m.id} className="th-member-card">
          <div className="th-member-top">
            <Party party={m.party} />
            <div>
              <div className="th-member-name">{m.name}</div>
              <div className="th-member-sub">{m.chamber || `Chamber ${NA}`}{m.state && ` · ${m.state}`}</div>
            </div>
            <FollowButton on={followed.has(m.id)} onClick={() => toggleFollow(m.id)} label="Follow" onLabel="Following" />
          </div>
          <div className="th-member-stats">
            <div><b>{m.recent}</b><i>filed, 90d</i></div>
            <div><b>{m.buys}</b><i>buys</i></div>
            <div><b>{m.sells}</b><i>sells</i></div>
          </div>
        </div>
      ))}
    </div>
  );
}
