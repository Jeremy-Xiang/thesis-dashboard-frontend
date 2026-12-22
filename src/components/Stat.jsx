import SplitFlap from "./SplitFlap.jsx";
import { NA } from "./format.js";

export default function Stat({ label, value, note }) {
  return (
    <div className="th-stat">
      <div className="th-stat-v">{value === NA ? value : <SplitFlap value={value} />}{note && <small>{note}</small>}</div>
      <div className="th-stat-l">{label}</div>
    </div>
  );
}
