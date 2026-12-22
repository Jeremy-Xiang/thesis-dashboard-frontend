/* The shareable view: tab and filters, kept in the query string. Anything
   unrecognised falls back to the default, and other parameters are left alone. */
export const TABS = [["tape", "The Tape"], ["stocks", "Stocks"], ["members", "Members"], ["signals", "Signals"], ["ideas", "Ideas"]];

const DEFAULTS = { tab: "tape", q: "", side: "all", chamber: "all", following: false, stock: "" };
const ALLOWED = {
  tab: TABS.map(([k]) => k),
  side: ["all", "buy", "sell", "other"],
  chamber: ["all", "House", "Senate"],
};

export function parseView(search) {
  const p = new URLSearchParams(search);
  const pick = (k) => (ALLOWED[k].includes(p.get(k)) ? p.get(k) : DEFAULTS[k]);
  return {
    tab: pick("tab"), side: pick("side"), chamber: pick("chamber"),
    q: p.get("q") ?? "", stock: p.get("stock") ?? "",
    following: p.get("following") === "1",
  };
}

export function writeView(search, view) {
  const p = new URLSearchParams(search);
  for (const [key, fallback] of Object.entries(DEFAULTS)) {
    if (view[key] === fallback) p.delete(key);
    else p.set(key, view[key] === true ? "1" : view[key]);
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}
