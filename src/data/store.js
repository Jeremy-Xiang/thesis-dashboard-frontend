import { fetchFeed, FEED_URL } from "./api.js";
import { normalizeRows } from "./normalize.js";
import { latestFiled } from "./selectors.js";
import { parseDate } from "./dates.js";

export const WAKING_AFTER_MS = 5000;
export const REFRESH_EVERY_MS = 15 * 60 * 1000;

const noData = {
  trades: [], members: [], skippedCount: 0, latestFiled: null, checkedAt: null, asOf: null,
};

/* The feed as a tiny external store: loading, waking, live, stale or error.
   Nothing is saved between visits. 'stale' means a later refresh failed and the
   rows on screen are the ones fetched at checkedAt. */
export function createFeedStore({
  url = FEED_URL,
  fetchImpl = (...args) => globalThis.fetch(...args),
} = {}) {
  const listeners = new Set();
  let controller = null;
  let wakingTimer = null;
  let refreshTimer = null;
  let snapshot = { ...noData, status: "loading", refreshing: true, retry: () => load() };

  const set = (patch) => {
    snapshot = { ...snapshot, ...patch };
    listeners.forEach((fn) => fn());
  };

  function stop() {
    controller?.abort();
    controller = null;
    clearTimeout(wakingTimer);
    clearTimeout(refreshTimer);
  }

  async function load() {
    stop();
    const mine = (controller = new AbortController());
    const hasData = snapshot.status === "live" || snapshot.status === "stale";
    set(hasData ? { refreshing: true } : { status: "loading", refreshing: true });
    if (!hasData) wakingTimer = setTimeout(() => set({ status: "waking" }), WAKING_AFTER_MS);
    let patch;
    try {
      const { rows, asOf } = await fetchFeed({ url, fetchImpl, signal: mine.signal });
      const data = normalizeRows(rows);
      patch = {
        ...data,
        latestFiled: latestFiled(data.trades),
        asOf: parseDate(asOf),
        checkedAt: Date.now(),
        status: "live",
      };
    } catch {
      patch = { status: hasData ? "stale" : "error" };
    }
    if (controller !== mine) return;
    clearTimeout(wakingTimer);
    set({ ...patch, refreshing: false });
    refreshTimer = setTimeout(load, REFRESH_EVERY_MS);
  }

  return {
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    getSnapshot: () => snapshot,
    start: load,
    stop,
    /* For a tab coming back into view after timers were throttled. */
    refreshIfOld() {
      if (controller && !snapshot.refreshing && Date.now() - (snapshot.checkedAt ?? 0) >= REFRESH_EVERY_MS) load();
    },
  };
}
