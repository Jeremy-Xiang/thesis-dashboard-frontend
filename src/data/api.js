const API_BASE = import.meta.env?.VITE_API_URL || "https://thesis-dashboard-api.onrender.com";

export const FEED_URL = `${API_BASE}/api/flow/congress?days=120&all_tickers=true`;
export const ATTEMPT_TIMEOUT_MS = 20000;
export const RETRY_BUDGET_MS = 90000;
const DELAYS_MS = [2000, 4000, 8000, 16000, 25000, 25000];

const wait = (ms, signal) =>
  new Promise((resolve) => {
    const done = () => { clearTimeout(id); signal.removeEventListener("abort", done); resolve(); };
    const id = setTimeout(done, ms);
    signal.addEventListener("abort", done);
  });

async function attempt(url, fetchImpl, signal, timeoutMs) {
  const ctl = new AbortController();
  const abort = () => ctl.abort();
  signal.addEventListener("abort", abort);
  const id = setTimeout(abort, timeoutMs);
  try {
    const res = await fetchImpl(url, { signal: ctl.signal, cache: "no-store" });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.final = res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429;
      throw err;
    }
    const body = await res.json();
    if (!Array.isArray(body?.trades)) {
      const err = new Error("unexpected response");
      err.final = true;
      throw err;
    }
    /* as_of is the only data age we accept, and only the server can supply it. */
    return { rows: body.trades, asOf: typeof body.as_of === "string" ? body.as_of : null };
  } finally {
    clearTimeout(id);
    signal.removeEventListener("abort", abort);
  }
}

/* Raw feed rows, always from the network. A sleeping server can take a minute, so failures are retried
   for about 90 seconds before giving up. */
export async function fetchFeed({ url, fetchImpl, signal }) {
  const started = Date.now();
  for (let i = 0; ; i++) {
    const left = RETRY_BUDGET_MS - (Date.now() - started);
    try {
      return await attempt(url, fetchImpl, signal, Math.min(ATTEMPT_TIMEOUT_MS, left));
    } catch (err) {
      const delay = DELAYS_MS[i];
      const spent = Date.now() - started;
      if (signal.aborted || err.final || delay == null || spent + delay >= RETRY_BUDGET_MS) throw err;
      await wait(delay, signal);
      if (signal.aborted) throw err;
    }
  }
}
