import { FILING_WINDOW_DAYS } from "../data/normalize.js";

/* Signature element: the filing-lag bar. Position within the 45-day STOCK Act
   window. Ink early, ochre past 30d, red past 45d. */
export default function LagBar({ lag }) {
  const pct = Math.min(100, (lag / FILING_WINDOW_DAYS) * 100);
  const tone = lag > FILING_WINDOW_DAYS ? "var(--sell)" : lag > 30 ? "var(--amber)" : "var(--strong)";
  return (
    <span className="th-lagbar" aria-hidden="true">
      <span className="th-lagbar-fill" style={{ width: `${pct}%`, background: tone }} />
      <span className="th-lagbar-limit" />
    </span>
  );
}
