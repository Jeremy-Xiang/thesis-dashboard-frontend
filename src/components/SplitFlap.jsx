/* Departure board characters. They flip once, when the board first appears,
   which is only after real data has arrived. Later refreshes swap the text in
   place. Screen readers get the value once, as plain text. */
import { useEffect, useState } from "react";
import "./SplitFlap.css";

const STEP_MS = 70;
const FLIP_MS = 420;

export default function SplitFlap({ value }) {
  const chars = [...String(value)];
  const [flipFor] = useState(() => FLIP_MS + STEP_MS * chars.length);
  const [flipping, setFlipping] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setFlipping(false), flipFor);
    return () => clearTimeout(id);
  }, [flipFor]);

  return (
    <span className="sf-board">
      <span className="th-sr">{value}</span>
      <span className="sf-cells" aria-hidden="true">
        {chars.map((c, i) => (
          <span key={i} className={`sf-cell${flipping ? " sf-flip" : ""}`} style={{ "--sf-delay": `${i * STEP_MS}ms` }}>
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}
