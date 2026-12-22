import { plural } from "./format.js";

/* Buys against sells for one ticker, as counts of filing rows. The numbers are
   printed, so the bar is decoration for screen readers. */
export default function FlowBar({ buys, sells, others = 0 }) {
  return (
    <span className="th-flow">
      <span className="th-flow-n">{plural(buys, "buy")}</span>
      <span className="th-flowbar" aria-hidden="true">
        {buys > 0 && <span className="th-flowbar-buy" style={{ flexGrow: buys }} />}
        {sells > 0 && <span className="th-flowbar-sell" style={{ flexGrow: sells }} />}
      </span>
      <span className="th-flow-n">{plural(sells, "sell")}</span>
      {others > 0 && <span className="th-flow-other">+{others} other</span>}
    </span>
  );
}
