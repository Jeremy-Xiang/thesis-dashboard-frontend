import { MEMBER_INFO, NAME_ALIASES, STOCKS } from "./reference.js";
import { days } from "./selectors.js";

const canonicalName = (raw) => {
  const key = (raw || "").toLowerCase().replace(/[.,]/g, "").replace(/\s+/g, " ").trim();
  return NAME_ALIASES[key] || (raw || "Unknown").trim();
};
const slugId = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/* "$500,001 - $1,000,000" → { sizeMin: 500001, sizeMax: 1000000 } */
const parseRange = (label) => {
  const nums = (label || "").match(/[\d,]+/g)?.map((s) => +s.replace(/,/g, "")) || [];
  return { sizeMin: nums[0] || 0, sizeMax: nums[1] || nums[0] || 0 };
};

const STOCK_BY_TICKER = Object.fromEntries(STOCKS.map((s) => [s.ticker, s]));

export function buildLiveData(rows, TODAY = new Date()) {
  const trades = [];
  rows.forEach((r, i) => {
    const side = r.transaction === "BUY" ? "buy" : r.transaction === "SELL" ? "sell" : null;
    const ticker = (r.ticker || "").toUpperCase();
    const filedDate = r.filed || r.trade_date;
    if (!side || !ticker || !filedDate) return;
    const name = canonicalName(r.politician);
    const known = STOCK_BY_TICKER[ticker];
    trades.push({
      id: `live-${i}`,
      memberId: slugId(name),
      memberName: name,
      ticker,
      company: known?.company || ticker,
      sector: known?.sector || "",
      side,
      ...parseRange(r.amount_range),
      tradeDate: r.trade_date || filedDate,
      filedDate,
      retSince: null,   // perf vs SPY needs a price feed; rendered as "—"
      spySince: null,
      committeeNote: null,
      late: !!r.flagged,
      docUrl: r.doc_url || null,
      _chamber: r.chamber === "senate" ? "Senate" : r.chamber === "house" ? "House" : "",
    });
  });

  const byMember = {};
  trades.forEach((t) => {
    const m = (byMember[t.memberId] = byMember[t.memberId] || {
      id: t.memberId, name: t.memberName, chamber: "", count90: 0,
    });
    if (!m.chamber && t._chamber) m.chamber = t._chamber;
    if (days(t.filedDate, TODAY) <= 90) m.count90 += 1;
  });
  const members = Object.values(byMember).map((m) => {
    const info = MEMBER_INFO[m.name] || {};
    return {
      id: m.id,
      name: m.name,
      party: info.party || "—",
      chamber: m.chamber || "House",
      state: info.state || "",
      committees: info.committees || [],
      stats: { trades90d: m.count90, excessReturn1y: null, winRate: null },
    };
  });

  const filings7d = trades.filter((t) => days(t.filedDate, TODAY) <= 7).length;
  return { trades, members, filings7d };
}
