export const fmtMoney = (n) =>
  n >= 1000000 ? `$${(n / 1000000).toFixed(n % 1000000 ? 1 : 0)}M`
  : n >= 1000 ? `$${Math.round(n / 1000)}K`
  : `$${n}`;

/* Date-only strings parse as UTC midnight; pin to local so filings don't
   render a day early. */
export const fmtDate = (d) =>
  new Date(String(d).includes("T") ? d : `${d}T00:00:00`)
    .toLocaleDateString("en-US", { month: "short", day: "numeric" });
