import { COMPANIES, MEMBER_INFO, NAME_ALIASES } from "./reference.js";
import { dayDiff, parseDate } from "./dates.js";

export const FILING_WINDOW_DAYS = 45;

export function canonicalName(raw) {
  if (typeof raw !== "string") return null;
  const clean = raw.replace(/\s+/g, " ").trim();
  const key = clean.toLowerCase().replace(/[.,]/g, "");
  return NAME_ALIASES[key] || clean || null;
}

const slug = (name) =>
  name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");

const UNIT = { k: 1e3, m: 1e6, b: 1e9 };

/* "$500,001 - $1,000,000" gives both bounds. An open range has one bound, and
   anything unreadable has neither. Never 0 for unknown. */
export function parseRange(label) {
  const unknown = { sizeMin: null, sizeMax: null };
  if (typeof label !== "string") return unknown;
  const nums = [...label.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*([kmb](?![a-z]))?/gi)]
    .map((m) => Number(m[1].replace(/,/g, "")) * (UNIT[m[2]?.toLowerCase()] || 1));
  if (nums.length === 2) return nums[0] <= nums[1] ? { sizeMin: nums[0], sizeMax: nums[1] } : unknown;
  if (nums.length !== 1) return unknown;
  const [n] = nums;
  /* "$15,001 -" is half of a range, not an exact amount. */
  if (/[\d,kmb]\s*(?:-|\u2013|\u2014|\bto\b)\s*\$?\s*$|^\s*(?:-|\u2013|\u2014)/i.test(label)) return unknown;
  if (/\b(over|more than|above)\b|\+/i.test(label)) return { sizeMin: n, sizeMax: null };
  if (/\b(under|less than|below|up to|or less)\b/i.test(label)) return { sizeMin: null, sizeMax: n };
  return { sizeMin: n, sizeMax: n };
}

export function parseSide(raw) {
  const s = String(raw ?? "").trim().toLowerCase();
  if (/^(buy|purchase)$/.test(s)) return "buy";
  if (/^(sell|sale)([\s_(-]*(partial|full)\)?)?$/.test(s)) return "sell";
  return "other";
}

const parseTicker = (raw) => {
  const t = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  return /^[A-Z0-9][A-Z0-9./-]{0,9}$/.test(t) && !["N/A", "NONE"].includes(t) ? t : null;
};

const parseUrl = (raw) => (typeof raw === "string" && /^https?:\/\//i.test(raw) ? raw : null);

const parseChamber = (raw) => {
  const c = String(raw ?? "").trim().toLowerCase();
  return c === "senate" ? "Senate" : c === "house" ? "House" : null;
};

export function normalizeRows(rows) {
  const trades = [];
  const members = new Map();
  const seen = new Map();
  let skippedCount = 0;

  for (const r of rows) {
    const name = canonicalName(r?.politician);
    const memberId = name ? slug(name) : "";
    const ticker = parseTicker(r?.ticker);
    if (!memberId || !ticker) { skippedCount++; continue; }

    const tradeDate = parseDate(r.trade_date);
    const filedDate = parseDate(r.filed);
    const diff = dayDiff(tradeDate, filedDate);
    const lagDays = diff != null && diff >= 0 ? diff : null;
    const side = parseSide(r.transaction);
    const rawSide = String(r.transaction ?? "").trim().toUpperCase() || "UNKNOWN";
    const chamber = parseChamber(r.chamber);

    /* Ids come from content so an open row stays open across a refresh. */
    const key = [memberId, ticker, tradeDate, filedDate, rawSide, r.amount_range].join("|");
    const n = seen.get(key) || 0;
    seen.set(key, n + 1);

    trades.push({
      id: `${key}|${n}`,
      memberId, memberName: name, ticker,
      company: COMPANIES[ticker] || null,
      side, rawSide,
      ...parseRange(r.amount_range),
      tradeDate, filedDate, lagDays,
      late: lagDays != null && lagDays > FILING_WINDOW_DAYS,
      docUrl: parseUrl(r.doc_url),
    });

    const m = members.get(memberId) || {
      id: memberId, name, chamber: null,
      party: MEMBER_INFO[name]?.party ?? null,
      state: MEMBER_INFO[name]?.state ?? null,
      committees: [],
    };
    m.chamber ||= chamber;
    members.set(memberId, m);
  }
  return { trades, members: [...members.values()], skippedCount };
}
