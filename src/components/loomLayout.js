import { FILING_WINDOW_DAYS } from "../data/normalize.js";
import { dayDiff } from "../data/dates.js";

/* Geometry and counts for the disclosure loom. Pure, so every number the
   headline prints can be tested against the rows.

   Each row with a known lag is one thread, from its trade date on the top
   rail to its filing date on the bottom rail. Both rails share one day scale.
   A vertical line just after day d crosses exactly the threads with
   tradeDate <= d < filedDate: trades already made and not yet filed. */
export const LEAD_DAYS = 60;

const addDays = (iso, n) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

/* The scale always comes from every row, so filtering never moves a thread.
   `active` is the set of row ids the filters keep, or null for all of them.
   Counts cover active rows only. */
export function loomModel(trades, active = null) {
  const on = (t) => !active || active.has(t.id);
  const known = trades.filter((t) => t.lagDays != null);
  if (!known.length) return null;
  let firstTrade = known[0].tradeDate, firstFiled = known[0].filedDate, lastFiled = firstFiled;
  for (const t of known) {
    if (t.tradeDate < firstTrade) firstTrade = t.tradeDate;
    if (t.filedDate < firstFiled) firstFiled = t.filedDate;
    if (t.filedDate > lastFiled) lastFiled = t.filedDate;
  }
  /* A filing can report a trade from years ago. Those threads enter from the
     left edge instead of stretching the scale. */
  const lead = addDays(firstFiled, -LEAD_DAYS);
  const start = firstTrade > lead ? firstTrade : lead;
  const span = Math.max(1, dayDiff(start, lastFiled));

  const threads = known.map((t) => ({
    trade: t, on: on(t), a: dayDiff(start, t.tradeDate), b: dayDiff(start, t.filedDate),
  }));

  const hidden = new Array(span + 1).fill(0);
  const hiddenLate = new Array(span + 1).fill(0);
  for (const th of threads) {
    if (!th.on) continue;
    for (let d = Math.max(0, th.a); d < th.b && d <= span; d++) {
      hidden[d]++;
      if (th.trade.late) hiddenLate[d]++;
    }
  }
  let peak = 0;
  for (let d = 1; d <= span; d++) if (hidden[d] > hidden[peak]) peak = d;

  const months = [];
  for (let d = 0; d <= span; d++) {
    const iso = addDays(start, d);
    if (iso.endsWith("-01")) months.push({ d, iso });
  }

  return {
    start, span, threads, hidden, hiddenLate, peak, months,
    shown: threads.filter((th) => th.on).length,
    excluded: trades.filter((t) => on(t) && t.lagDays == null).length,
    early: threads.filter((th) => th.on && th.a < 0).length,
    dateOf: (d) => addDays(start, d),
  };
}

export const crosses = (th, d) => th.on && th.a <= d && d < th.b;

/* How far down the line the thread is crossed: 0 at the trade, 1 at the filing. */
export const crossAt = (th, d) => (d + 0.5 - th.a) / (th.b - th.a);

/* Threads crossed on day d, top to bottom. */
export function crossedOn(model, d) {
  return model.threads.filter((th) => crosses(th, d))
    .sort((p, q) => crossAt(p, d) - crossAt(q, d) || (p.trade.id < q.trade.id ? -1 : 1));
}

/* The crossed thread closest to a height on the line (0..1), within reach. */
export function nearestCrossing(crossed, d, at, reach) {
  let best = null;
  let bestGap = reach;
  for (const th of crossed) {
    const gap = Math.abs(crossAt(th, d) - at);
    if (gap <= bestGap) { best = th; bestGap = gap; }
  }
  return best;
}

export { FILING_WINDOW_DAYS };
