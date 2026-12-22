export const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

export function flowByTicker(trades) {
  const flow = {};
  trades.forEach((t) => {
    const f = (flow[t.ticker] = flow[t.ticker] || {
      buys: 0, sells: 0, buyers: new Set(), committee: 0, totalMin: 0, lastFiled: null,
    });
    if (t.side === "buy") { f.buys++; f.buyers.add(t.memberId); f.totalMin += t.sizeMin; }
    else f.sells++;
    if (t.committeeNote && t.side === "buy") f.committee++;
    if (!f.lastFiled || t.filedDate > f.lastFiled) f.lastFiled = t.filedDate;
  });
  return flow;
}

export function recommend(allStocks, flow, fmtMoney, today) {
  return allStocks
    .map((s) => {
      const f = flow[s.ticker];
      if (!f || f.buys === 0) return null;
      const net = f.buys - f.sells;
      if (net <= 0) return null;
      let score = 0;
      const why = [];
      if (f.buyers.size >= 2) {
        score += 3 + (f.buyers.size - 2);
        why.push(`Cluster: ${f.buyers.size} members bought within the window`);
      }
      if (f.committee > 0) {
        score += Math.min(4, f.committee * 2);
        why.push(`${f.committee} buy${f.committee > 1 ? "s" : ""} from members with committee jurisdiction over the sector`);
      }
      score += net;
      why.push(`Net congressional flow +${net} (${f.buys} buys / ${f.sells} sells)`);
      if (f.totalMin >= 1000000) { score += 4; why.push(`Combined reported size ≥ ${fmtMoney(f.totalMin)}`); }
      else if (f.totalMin >= 100000) { score += 2; why.push(`Combined reported size ≥ ${fmtMoney(f.totalMin)}`); }
      if (days(f.lastFiled, today) <= 14) { score += 2; why.push(`Most recent filing ${days(f.lastFiled, today)}d ago`); }
      return { ...s, score, why, flow: f };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

export function netSelling(allStocks, flow) {
  return allStocks.filter((s) => {
    const f = flow[s.ticker];
    return f && f.sells > f.buys;
  });
}

export function clusters(trades, followed) {
  const byTicker = {};
  trades.filter((t) => t.side === "buy").forEach((t) => {
    (byTicker[t.ticker] = byTicker[t.ticker] || []).push(t);
  });
  return Object.entries(byTicker)
    .map(([ticker, ts]) => {
      const ids = [...new Set(ts.map((t) => t.memberId))];
      if (ids.length < 2) return null;
      const span = days(
        ts.reduce((a, t) => (t.tradeDate < a ? t.tradeDate : a), ts[0].tradeDate),
        ts.reduce((a, t) => (t.tradeDate > a ? t.tradeDate : a), ts[0].tradeDate)
      );
      if (span > 30) return null;
      const followedCount = ids.filter((id) => followed.has(id)).length;
      return { ticker, company: ts[0].company, trades: ts, memberIds: ids, followedCount,
               totalMin: ts.reduce((s, t) => s + t.sizeMin, 0) };
    })
    .filter(Boolean)
    .sort((a, b) => b.totalMin - a.totalMin);
}

export function medianLag(trades) {
  const lags = trades.map((t) => days(t.tradeDate, t.filedDate)).sort((a, b) => a - b);
  return lags[Math.floor(lags.length / 2)];
}
