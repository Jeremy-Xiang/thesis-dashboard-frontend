import { FILING_WINDOW_DAYS } from "../data/normalize.js";

/* Signature element: the filing-lag bar. Position within the 45-day STOCK Act
   window. Fills paper-cream early, shifts amber past 30d, red past 45d. */
export default function LagBar({ lag }) {
  const pct = Math.min(100, (lag / FILING_WINDOW_DAYS) * 100);
  const tone = lag > FILING_WINDOW_DAYS ? "#E25C5C" : lag > 30 ? "#D9A441" : "#EDE6D6";
  return (
    <span className="th-lagbar" aria-hidden="true">
      <span className="th-lagbar-fill" style={{ width: `${pct}%`, background: tone }} />
      <span className="th-lagbar-limit" />
    </span>
  );
}
