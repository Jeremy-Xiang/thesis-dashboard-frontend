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

  const ordered = [...known].sort((a, b) =>
    a.lagDays - b.lagDays || SIDE_ORDER[a.side] - SIDE_ORDER[b.side] || a.id.localeCompare(b.id));
  const height = new Map();
  const placed = ordered.map((t) => {
    const over = t.lagDays > AXIS_MAX;
    /* Marks closer than one mark width stack in one straight column, centred on
       it but never pushed past the last on-time day or the first late one. */
    const slot = Math.floor(x(t.lagDays) / MARK);
    const centre = (slot + 0.5) * MARK;
    const cx = over ? overX
      : t.late ? Math.max(centre, x(FILING_WINDOW_DAYS + 1)) : Math.min(centre, x(FILING_WINDOW_DAYS));
    const column = over ? "over" : `${t.late}:${slot}`;
    const level = height.get(column) || 0;
    height.set(column, level + 1);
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
    limitX, plotH, overX: overflow ? overX : null, max,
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
