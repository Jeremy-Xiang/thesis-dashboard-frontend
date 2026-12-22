import { COMPANIES, HOUSEHOLD } from "./reference.js";
import { dayDiff } from "./dates.js";

export const CLUSTER_WINDOW_DAYS = 30;

const later = (a, b) => (b && (!a || b > a) ? b : a);
const sumKnownMin = (trades) => {
  const known = trades.filter((t) => t.sizeMin != null);
  return known.length ? known.reduce((s, t) => s + t.sizeMin, 0) : null;
};
const household = (t) => HOUSEHOLD[t.memberId] || t.memberId;
const groupByTicker = (trades) => {
  const by = new Map();
  for (const t of trades) by.set(t.ticker, [...(by.get(t.ticker) || []), t]);
  return by;
};

/* For each ticker, the most recent window of trade dates, at most 30 days wide,
   in which at least two households bought. */
export function clusters(trades) {
  const out = [];
  for (const [ticker, list] of groupByTicker(trades.filter((t) => t.side === "buy" && t.tradeDate))) {
    const sorted = [...list].sort((a, b) => a.tradeDate.localeCompare(b.tradeDate));
    for (let end = sorted.length - 1; end > 0; end--) {
      const to = sorted[end].tradeDate;
      const inside = sorted.filter((t) => t.tradeDate <= to && dayDiff(t.tradeDate, to) <= CLUSTER_WINDOW_DAYS);
      if (new Set(inside.map(household)).size < 2) continue;
      out.push({
        ticker, company: COMPANIES[ticker] || null,
        memberIds: [...new Set(inside.map((t) => t.memberId))],
        households: new Set(inside.map(household)).size,
        trades: inside, from: inside[0].tradeDate, to, totalMin: sumKnownMin(inside),
      });
      break;
    }
  }
  return out.sort((a, b) => b.to.localeCompare(a.to) || (b.totalMin ?? 0) - (a.totalMin ?? 0));
}

export function flowByTicker(trades) {
  const flow = {};
  for (const [ticker, list] of groupByTicker(trades)) {
    const buys = list.filter((t) => t.side === "buy");
    const sells = list.filter((t) => t.side === "sell").length;
    flow[ticker] = {
      ticker, company: COMPANIES[ticker] || null,
      buys: buys.length, sells, others: list.length - buys.length - sells,
      members: new Set(list.map((t) => t.memberId)).size,
      lastFiled: list.reduce((a, t) => later(a, t.filedDate), null),
      totalMin: sumKnownMin(buys),
    };
  }
  return flow;
}

/* Tickers with more buys than sells, ranked. Every input is returned so the
   view can show why. */
export function rankTickers(trades, today) {
  const found = Object.fromEntries(clusters(trades).map((c) => [c.ticker, c]));
  return Object.values(flowByTicker(trades))
    .filter((f) => f.buys > f.sells)
    .map((f) => {
      const cluster = found[f.ticker] || null;
      const net = f.buys - f.sells;
      const age = dayDiff(f.lastFiled, today);
      const recentDays = age != null && age >= 0 && age <= 14 ? age : null;
      let score = net;
      if (cluster) score += 3 + (cluster.households - 2);
      if (f.totalMin >= 1000000) score += 4;
      else if (f.totalMin >= 100000) score += 2;
      if (recentDays != null) score += 2;
      return { ...f, net, cluster, recentDays, score };
    })
    .sort((a, b) => b.score - a.score || a.ticker.localeCompare(b.ticker));
}

export const netSelling = (trades) =>
  Object.values(flowByTicker(trades))
    .filter((f) => f.sells > f.buys)
    .sort((a, b) => b.sells - b.buys - (a.sells - a.buys) || a.ticker.localeCompare(b.ticker));

export function medianLag(trades) {
  const lags = trades.map((t) => t.lagDays).filter((n) => n != null).sort((a, b) => a - b);
  if (!lags.length) return null;
  const mid = Math.floor(lags.length / 2);
  return lags.length % 2 ? lags[mid] : (lags[mid - 1] + lags[mid]) / 2;
}

/* Transactions filed today or in the previous n - 1 days. */
export const filedWithin = (trades, today, n) =>
  trades.filter((t) => {
    const age = dayDiff(t.filedDate, today);
    return age != null && age >= 0 && age < n;
  }).length;

export const latestFiled = (trades) => trades.reduce((a, t) => later(a, t.filedDate), null);
