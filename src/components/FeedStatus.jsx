import { fmtDate, fmtDateTime } from "./format.js";

const DOT = { loading: "wait", waking: "wait", live: "live", stale: "wait", error: "error" };

export default function FeedStatus({ status, refreshing, latestFiled, checkedAt, asOf, today, retry }) {
  const text = {
    loading: "Fetching filings…",
    waking: "Waiting for the server…",
    error: "Feed unavailable",
    live: `Latest filing ${fmtDate(latestFiled, today)} · checked ${fmtDateTime(checkedAt)}`,
    stale: `Refresh failed. Showing filings fetched ${fmtDateTime(checkedAt)}`,
  }[status];
  const hasData = status === "live" || status === "stale";
  return (
    <div className="th-fresh" role="status">
      <span className={`th-fresh-dot th-fresh-${DOT[status]}`} />
      <span>{text}{hasData && asOf ? ` · data as of ${fmtDate(asOf, today)}` : ""}</span>
      {hasData && (
        <button type="button" className="th-btn" onClick={retry} disabled={refreshing}>
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      )}
    </div>
  );
}
