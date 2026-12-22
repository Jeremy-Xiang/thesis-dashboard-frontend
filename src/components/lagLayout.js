import { FILING_WINDOW_DAYS } from "../data/normalize.js";

/* Geometry for the disclosure lag field. Pure, so the counts can be tested. */
export const MARK = 8;
const PAD = 8;
const GAP = 10; // break in the axis so the deadline line never touches a mark
const OVER_W = 34;
const AXIS_MAX = 120;
const PLOT_MAX_H = 132;
const PLOT_MIN_H = 54;
const SIDE_ORDER = { buy: 0, sell: 1, other: 2 };

export function lagLayout(trades, width) {
  const known = trades.filter((t) => t.lagDays != null);
  const longest = known.reduce((m, t) => Math.max(m, t.lagDays), 0);
  const max = Math.min(AXIS_MAX, Math.max(60, Math.ceil(longest / 15) * 15));
  const overflow = longest > AXIS_MAX;
  const span = Math.max(1, width - 2 * PAD - GAP - (overflow ? OVER_W : 0));
  const x = (d) => PAD + (d / max) * span + (d > FILING_WINDOW_DAYS ? GAP : 0);
  const limitX = PAD + ((FILING_WINDOW_DAYS + 0.5) / max) * span + GAP / 2;
  const overX = width - PAD - MARK / 2;

  /* Columns are counted outward from the deadline line, so neighbours never
     overlap and nothing crosses it. */
  const column = (t) => {
    if (t.lagDays > AXIS_MAX) return overX;
    const edge = x(t.late ? FILING_WINDOW_DAYS + 1 : FILING_WINDOW_DAYS);
    const steps = Math.floor(Math.abs(x(t.lagDays) - edge) / MARK);
    return t.late ? edge + steps * MARK : edge - steps * MARK;
  };
  /* Within a column, buys sit at the bottom, then sells, then the rest, so a
     crowded column still reads as a stack. */
  const ordered = known.map((t) => ({ t, x: column(t) })).sort((a, b) =>
    a.x - b.x || SIDE_ORDER[a.t.side] - SIDE_ORDER[b.t.side] || a.t.lagDays - b.t.lagDays || a.t.id.localeCompare(b.t.id));
  const height = new Map();
  const placed = ordered.map(({ t, x: cx }) => {
    const level = height.get(cx) || 0;
    height.set(cx, level + 1);
    return { trade: t, x: cx, level };
  });

  const tallest = Math.max(0, ...height.values());
  const step = tallest > 1 ? Math.min(MARK + 1, (PLOT_MAX_H - MARK) / (tallest - 1)) : MARK + 1;
  const plotH = Math.max(PLOT_MIN_H, MARK + Math.max(0, tallest - 1) * step);
  const ticks = [0, 15, 30, FILING_WINDOW_DAYS, 60, 90, 120].filter((d) => d <= max && !(overflow && d === max)); // the overflow label sits there

  return {
    marks: placed.map((p) => ({ trade: p.trade, x: p.x, y: plotH - MARK / 2 - p.level * step })),
    excluded: trades.length - known.length,
    late: known.filter((t) => t.late).length,
    ticks: ticks.map((d) => ({ d, x: x(d) })),
    limitX, plotH, dense: step < MARK, overX: overflow ? overX : null, max,
  };
}

/* The mark closest to a pointer, within reach of a fingertip. */
export function nearestMark(marks, px, py, reach = 14) {
  let best = -1;
  let bestD = reach * reach;
  marks.forEach((m, i) => {
    const d = (m.x - px) ** 2 + (m.y - py) ** 2;
    if (d <= bestD) { best = i; bestD = d; }
  });
  return best;
}
