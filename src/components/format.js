/* Display helpers. Unknown values always read "n/a". */
export const NA = "n/a";

export function fmtDate(iso, today) {
  if (!iso) return NA;
  const [y, m, d] = iso.split("-").map(Number);
  const otherYear = today && !today.startsWith(`${y}-`);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short", day: "numeric", timeZone: "UTC", ...(otherYear && { year: "numeric" }),
  });
}

export const fmtDateTime = (ms) =>
  ms == null ? NA : new Date(ms).toLocaleString("en-US",
    { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

const trim = (n) => String(Number(n.toFixed(1)));

export const fmtMoney = (n) =>
  n == null ? NA
  : n >= 1e6 ? `$${trim(n / 1e6)}M`
  : n >= 1e3 ? `$${Math.round(n / 1e3)}K`
  : `$${n}`;

/* A reported bucket. Open ranges stay open. */
export function fmtSize({ sizeMin, sizeMax }) {
  if (sizeMin == null && sizeMax == null) return NA;
  if (sizeMax == null) return `${fmtMoney(sizeMin)}+`;
  if (sizeMin == null) return `Up to ${fmtMoney(sizeMax)}`;
  return sizeMin === sizeMax ? fmtMoney(sizeMin) : `${fmtMoney(sizeMin)}–${fmtMoney(sizeMax)}`;
}

export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
