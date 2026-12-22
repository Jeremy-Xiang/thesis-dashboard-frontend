/* Hand maintained reference data. None of this comes from the disclosure feed,
   and it can go out of date. No trades, prices or returns belong in this file. */

/* The feed spells some names more than one way. */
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

/* Spouse entries that count as the member's household in cluster detection. */
export const HOUSEHOLD = { "paul-pelosi": "nancy-pelosi" };

export const MEMBER_INFO = {
  "Nancy Pelosi": { party: "D", state: "CA" },
  "Josh Gottheimer": { party: "D", state: "NJ" },
  "Tommy Tuberville": { party: "R", state: "AL" },
  "Michael McCaul": { party: "R", state: "TX" },
  "Ro Khanna": { party: "D", state: "CA" },
  "Dan Crenshaw": { party: "R", state: "TX" },
  "Mark Warner": { party: "D", state: "VA" },
  "Kevin McCarthy": { party: "R", state: "CA" },
  "Markwayne Mullin": { party: "R", state: "OK" },
  "John Boozman": { party: "R", state: "AR" },
  "Scott Franklin": { party: "R", state: "FL" },
  "Gil Cisneros": { party: "D", state: "CA" },
  "Cleo Fields": { party: "D", state: "LA" },
};

export const COMPANIES = {
  NVDA: "NVIDIA Corp", AVGO: "Broadcom Inc", LMT: "Lockheed Martin", RTX: "RTX Corp",
  GD: "General Dynamics", PLTR: "Palantir Technologies", MSFT: "Microsoft Corp", AAPL: "Apple Inc",
  GOOGL: "Alphabet Inc", JPM: "JPMorgan Chase", XOM: "Exxon Mobil", CVX: "Chevron Corp",
  OXY: "Occidental Petroleum", UNH: "UnitedHealth Group", NSC: "Norfolk Southern",
  TSLA: "Tesla Inc", AMD: "Advanced Micro Devices", META: "Meta Platforms",
};
