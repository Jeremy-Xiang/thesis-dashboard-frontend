export const META = {
  freshness: "demo data",
  trackedMembers: 28,
  filings7d: 41,
};

export const MEMBERS = [
  { id: "m1", name: "Dan Crenshaw", party: "R", chamber: "House", state: "TX", committees: ["Energy & Commerce", "Intelligence"], stats: { trades90d: 14, excessReturn1y: 11.2, winRate: 64 } },
  { id: "m2", name: "Nancy Pelosi", party: "D", chamber: "House", state: "CA", committees: [], stats: { trades90d: 6, excessReturn1y: 28.4, winRate: 71 } },
  { id: "m3", name: "Tommy Tuberville", party: "R", chamber: "Senate", state: "AL", committees: ["Armed Services", "Agriculture"], stats: { trades90d: 31, excessReturn1y: 4.1, winRate: 52 } },
  { id: "m4", name: "Ro Khanna", party: "D", chamber: "House", state: "CA", committees: ["Armed Services", "Oversight"], stats: { trades90d: 48, excessReturn1y: 7.8, winRate: 58 } },
  { id: "m5", name: "Markwayne Mullin", party: "R", chamber: "Senate", state: "OK", committees: ["Armed Services", "Environment & Public Works"], stats: { trades90d: 19, excessReturn1y: 15.6, winRate: 61 } },
  { id: "m6", name: "Josh Gottheimer", party: "D", chamber: "House", state: "NJ", committees: ["Financial Services", "Intelligence"], stats: { trades90d: 57, excessReturn1y: 9.3, winRate: 56 } },
  { id: "m7", name: "Michael McCaul", party: "R", chamber: "House", state: "TX", committees: ["Foreign Affairs", "Homeland Security"], stats: { trades90d: 42, excessReturn1y: 12.9, winRate: 60 } },
  { id: "m8", name: "Debbie Wasserman Schultz", party: "D", chamber: "House", state: "FL", committees: ["Appropriations"], stats: { trades90d: 9, excessReturn1y: 5.4, winRate: 55 } },
  { id: "m9", name: "Shelley Moore Capito", party: "R", chamber: "Senate", state: "WV", committees: ["Appropriations", "Commerce"], stats: { trades90d: 11, excessReturn1y: 6.7, winRate: 57 } },
  { id: "m10", name: "Suzan DelBene", party: "D", chamber: "House", state: "WA", committees: ["Ways & Means"], stats: { trades90d: 8, excessReturn1y: 13.1, winRate: 63 } },
];

export const TRADES = [
  { id: "t1", memberId: "m2", ticker: "NVDA", company: "NVIDIA Corp", sector: "Semiconductors", side: "buy", sizeMin: 1000001, sizeMax: 5000000, tradeDate: "2026-05-22", filedDate: "2026-06-08", retSince: 6.8, spySince: 1.1, committeeNote: null },
  { id: "t2", memberId: "m7", ticker: "NVDA", company: "NVIDIA Corp", sector: "Semiconductors", side: "buy", sizeMin: 15001, sizeMax: 50000, tradeDate: "2026-05-28", filedDate: "2026-06-06", retSince: 4.2, spySince: 0.8, committeeNote: "Foreign Affairs — chip export policy jurisdiction" },
  { id: "t3", memberId: "m6", ticker: "NVDA", company: "NVIDIA Corp", sector: "Semiconductors", side: "buy", sizeMin: 1001, sizeMax: 15000, tradeDate: "2026-05-30", filedDate: "2026-06-09", retSince: 3.5, spySince: 0.6, committeeNote: null },
  { id: "t4", memberId: "m3", ticker: "LMT", company: "Lockheed Martin", sector: "Defense", side: "buy", sizeMin: 50001, sizeMax: 100000, tradeDate: "2026-04-29", filedDate: "2026-06-05", retSince: 5.9, spySince: 2.3, committeeNote: "Armed Services — defense appropriations oversight" },
  { id: "t5", memberId: "m5", ticker: "LMT", company: "Lockheed Martin", sector: "Defense", side: "buy", sizeMin: 15001, sizeMax: 50000, tradeDate: "2026-05-04", filedDate: "2026-06-02", retSince: 4.7, spySince: 2.0, committeeNote: "Armed Services — defense appropriations oversight" },
  { id: "t6", memberId: "m4", ticker: "AAPL", company: "Apple Inc", sector: "Technology", side: "sell", sizeMin: 15001, sizeMax: 50000, tradeDate: "2026-05-12", filedDate: "2026-05-26", retSince: -2.1, spySince: 1.6, committeeNote: null },
  { id: "t7", memberId: "m1", ticker: "XOM", company: "Exxon Mobil", sector: "Energy", side: "buy", sizeMin: 15001, sizeMax: 50000, tradeDate: "2026-05-18", filedDate: "2026-06-07", retSince: 3.3, spySince: 1.2, committeeNote: "Energy & Commerce — energy policy jurisdiction" },
  { id: "t8", memberId: "m2", ticker: "AVGO", company: "Broadcom Inc", sector: "Semiconductors", side: "buy", sizeMin: 500001, sizeMax: 1000000, tradeDate: "2026-04-15", filedDate: "2026-05-27", retSince: 12.4, spySince: 3.1, committeeNote: null },
  { id: "t9", memberId: "m6", ticker: "JPM", company: "JPMorgan Chase", sector: "Financials", side: "buy", sizeMin: 15001, sizeMax: 50000, tradeDate: "2026-05-20", filedDate: "2026-06-04", retSince: 2.2, spySince: 1.1, committeeNote: "Financial Services — bank regulation jurisdiction" },
  { id: "t10", memberId: "m3", ticker: "RTX", company: "RTX Corp", sector: "Defense", side: "buy", sizeMin: 15001, sizeMax: 50000, tradeDate: "2026-05-06", filedDate: "2026-06-08", retSince: 3.9, spySince: 1.9, committeeNote: "Armed Services — defense appropriations oversight" },
  { id: "t11", memberId: "m10", ticker: "MSFT", company: "Microsoft Corp", sector: "Technology", side: "buy", sizeMin: 50001, sizeMax: 100000, tradeDate: "2026-05-25", filedDate: "2026-06-03", retSince: 2.8, spySince: 0.9, committeeNote: null },
  { id: "t12", memberId: "m8", ticker: "UNH", company: "UnitedHealth Group", sector: "Healthcare", side: "sell", sizeMin: 1001, sizeMax: 15000, tradeDate: "2026-05-15", filedDate: "2026-06-01", retSince: -4.6, spySince: 1.4, committeeNote: null },
  { id: "t13", memberId: "m9", ticker: "NSC", company: "Norfolk Southern", sector: "Industrials", side: "buy", sizeMin: 1001, sizeMax: 15000, tradeDate: "2026-05-08", filedDate: "2026-05-29", retSince: 1.7, spySince: 1.5, committeeNote: "Commerce — rail oversight jurisdiction" },
  { id: "t14", memberId: "m4", ticker: "PLTR", company: "Palantir Technologies", sector: "Software", side: "buy", sizeMin: 1001, sizeMax: 15000, tradeDate: "2026-06-01", filedDate: "2026-06-09", retSince: 5.1, spySince: 0.4, committeeNote: "Armed Services — defense software contracts" },
  { id: "t15", memberId: "m7", ticker: "GD", company: "General Dynamics", sector: "Defense", side: "buy", sizeMin: 15001, sizeMax: 50000, tradeDate: "2026-04-22", filedDate: "2026-06-04", retSince: 7.2, spySince: 2.6, committeeNote: "Homeland Security — border tech contracts" },
  { id: "t16", memberId: "m5", ticker: "OXY", company: "Occidental Petroleum", sector: "Energy", side: "sell", sizeMin: 15001, sizeMax: 50000, tradeDate: "2026-05-27", filedDate: "2026-06-07", retSince: -1.3, spySince: 0.8, committeeNote: null },
  { id: "t17", memberId: "m2", ticker: "GOOGL", company: "Alphabet Inc", sector: "Technology", side: "sell", sizeMin: 250001, sizeMax: 500000, tradeDate: "2026-05-02", filedDate: "2026-06-01", retSince: -0.9, spySince: 2.1, committeeNote: null },
  { id: "t18", memberId: "m1", ticker: "CVX", company: "Chevron Corp", sector: "Energy", side: "buy", sizeMin: 1001, sizeMax: 15000, tradeDate: "2026-06-03", filedDate: "2026-06-09", retSince: 1.1, spySince: 0.3, committeeNote: "Energy & Commerce — energy policy jurisdiction" },
];

/* Stock quotes — replace with your quote feed (e.g. Finnhub/FMP) in the same
   shape. `spark` is the last 8 closes, any scale (rendered relative). */
export const STOCKS = [
  { ticker: "NVDA", company: "NVIDIA Corp", sector: "Semiconductors", price: 168.42, chg1d: 1.8, spark: [151, 154, 158, 156, 161, 163, 166, 168.4] },
  { ticker: "AVGO", company: "Broadcom Inc", sector: "Semiconductors", price: 312.10, chg1d: 0.9, spark: [281, 288, 285, 294, 301, 298, 308, 312.1] },
  { ticker: "LMT", company: "Lockheed Martin", sector: "Defense", price: 542.75, chg1d: 0.4, spark: [512, 518, 515, 524, 531, 528, 538, 542.8] },
  { ticker: "RTX", company: "RTX Corp", sector: "Defense", price: 138.20, chg1d: 0.6, spark: [130, 132, 131, 134, 133, 136, 137, 138.2] },
  { ticker: "GD", company: "General Dynamics", sector: "Defense", price: 318.55, chg1d: -0.2, spark: [301, 305, 309, 307, 312, 316, 319, 318.6] },
  { ticker: "PLTR", company: "Palantir Technologies", sector: "Software", price: 92.18, chg1d: 2.6, spark: [84, 86, 85, 88, 87, 90, 89.5, 92.2] },
  { ticker: "MSFT", company: "Microsoft Corp", sector: "Technology", price: 512.30, chg1d: 0.5, spark: [494, 498, 503, 500, 506, 509, 508, 512.3] },
  { ticker: "AAPL", company: "Apple Inc", sector: "Technology", price: 231.64, chg1d: -0.7, spark: [240, 238, 236, 237, 234, 235, 233, 231.6] },
  { ticker: "GOOGL", company: "Alphabet Inc", sector: "Technology", price: 198.40, chg1d: -0.3, spark: [201, 203, 200, 202, 199, 200, 199, 198.4] },
  { ticker: "JPM", company: "JPMorgan Chase", sector: "Financials", price: 287.95, chg1d: 0.8, spark: [274, 277, 276, 280, 282, 284, 286, 288] },
  { ticker: "XOM", company: "Exxon Mobil", sector: "Energy", price: 121.85, chg1d: 1.1, spark: [115, 116, 118, 117, 119, 118.5, 120.4, 121.9] },
  { ticker: "CVX", company: "Chevron Corp", sector: "Energy", price: 162.10, chg1d: 0.7, spark: [156, 158, 157, 159, 160, 159.5, 161, 162.1] },
  { ticker: "OXY", company: "Occidental Petroleum", sector: "Energy", price: 47.32, chg1d: -1.2, spark: [50, 49.4, 49.8, 49, 48.5, 48.8, 47.9, 47.3] },
  { ticker: "UNH", company: "UnitedHealth Group", sector: "Healthcare", price: 402.18, chg1d: -1.6, spark: [428, 422, 425, 418, 414, 410, 408, 402.2] },
  { ticker: "NSC", company: "Norfolk Southern", sector: "Industrials", price: 261.40, chg1d: 0.3, spark: [252, 255, 254, 257, 256, 259, 260, 261.4] },
  { ticker: "TSLA", company: "Tesla Inc", sector: "Automotive", price: 286.50, chg1d: 3.1, spark: [262, 270, 266, 274, 271, 278, 279, 286.5] },
  { ticker: "AMD", company: "Advanced Micro Devices", sector: "Semiconductors", price: 172.85, chg1d: 1.4, spark: [160, 163, 162, 166, 168, 167, 170, 172.9] },
  { ticker: "META", company: "Meta Platforms", sector: "Technology", price: 742.60, chg1d: 0.2, spark: [718, 724, 721, 730, 728, 736, 740, 742.6] },
];

/* The disclosure feed spells names inconsistently ("Rohit Khanna",
   "Thomas H Tuberville"); canonicalize so grouping and follows work. */
export const NAME_ALIASES = {
  "rohit khanna": "Ro Khanna",
  "thomas h tuberville": "Tommy Tuberville",
  "thomas tuberville": "Tommy Tuberville",
  "michael t mccaul": "Michael McCaul",
  "daniel crenshaw": "Dan Crenshaw",
  "joshua gottheimer": "Josh Gottheimer",
  "gilbert cisneros": "Gil Cisneros",
  "gilbert ray cisneros jr": "Gil Cisneros",
  "mark r warner": "Mark Warner",
  "nancy patricia pelosi": "Nancy Pelosi",
};

/* Party/state/committees aren't in PTR filings — static info for the
   watched-member roster the backend tracks. Unknown members degrade fine. */
export const MEMBER_INFO = {
  "Nancy Pelosi": { party: "D", state: "CA", committees: [] },
  "Paul Pelosi": { party: "D", state: "CA", committees: [] },
  "Josh Gottheimer": { party: "D", state: "NJ", committees: ["Financial Services", "Intelligence"] },
  "Tommy Tuberville": { party: "R", state: "AL", committees: ["Armed Services", "Agriculture"] },
  "Michael McCaul": { party: "R", state: "TX", committees: ["Foreign Affairs", "Homeland Security"] },
  "Ro Khanna": { party: "D", state: "CA", committees: ["Armed Services", "Oversight"] },
  "Dan Crenshaw": { party: "R", state: "TX", committees: ["Energy & Commerce", "Intelligence"] },
  "Mark Warner": { party: "D", state: "VA", committees: ["Intelligence", "Finance"] },
  "Kevin McCarthy": { party: "R", state: "CA", committees: [] },
  "Markwayne Mullin": { party: "R", state: "OK", committees: ["Armed Services", "Environment & Public Works"] },
  "John Boozman": { party: "R", state: "AR", committees: ["Agriculture", "Appropriations"] },
  "Scott Franklin": { party: "R", state: "FL", committees: ["Appropriations"] },
  "Gil Cisneros": { party: "D", state: "CA", committees: ["Armed Services"] },
  "Cleo Fields": { party: "D", state: "LA", committees: ["Financial Services"] },
};
