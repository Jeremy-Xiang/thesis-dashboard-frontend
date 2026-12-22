import SplitFlap from "./SplitFlap.jsx";

export default function Stat({ label, value, note }) {
  return (
    <div className="th-stat">
      <div className="th-stat-v"><SplitFlap value={value} />{note && <small> {note}</small>}</div>
      <div className="th-stat-l">{label}</div>
    </div>
  );
}
