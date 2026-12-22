import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createFeedStore, REFRESH_EVERY_MS } from "../src/data/store.js";
import { readStoredList, writeStoredList } from "../src/data/storage.js";
import fixture from "./fixtures/congress.json";

const memory = (init = {}) => {
  const data = { ...init };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } };
};
const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
const ok = (body) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
const down = () => Promise.resolve({ ok: false, status: 503, json: () => Promise.resolve({}) });
const hang = (_url, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));

let store;
const start = (fetchImpl) => {
  store = createFeedStore({ fetchImpl, url: "http://feed.test" });
  store.start();
  return store;
};
const advance = (ms) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-22T08:30:00Z")); });
afterEach(() => { store?.stop(); vi.useRealTimers(); });

describe("feed store", () => {
  it("goes loading, waking after 5 s, then error after retries within 90 s", async () => {
    const fetchImpl = vi.fn(hang);
    start(fetchImpl);
    expect(store.getSnapshot()).toMatchObject({ status: "loading", trades: [], members: [] });
    await advance(5000);
    expect(store.getSnapshot().status).toBe("waking");
    await advance(85000);
    expect(store.getSnapshot()).toMatchObject({ status: "error", trades: [], latestFiled: null, checkedAt: null });
    expect(fetchImpl.mock.calls.length).toBeGreaterThan(2);
  });

  it("retries a 503 and recovers", async () => {
    const fetchImpl = vi.fn().mockImplementationOnce(down).mockImplementation(() => ok(fixture));
    start(fetchImpl);
    await advance(3000);
    expect(store.getSnapshot()).toMatchObject({ status: "live", latestFiled: "2026-12-19", skippedCount: 0 });
    expect(store.getSnapshot().checkedAt).toBeGreaterThan(0);
  });

  it("retry() starts again after an error", async () => {
    let up = false;
    start(() => (up ? ok(fixture) : down()));
    await advance(90000);
    expect(store.getSnapshot().status).toBe("error");
    up = true;
    store.getSnapshot().retry();
    expect(store.getSnapshot().status).toBe("loading");
    await advance(10);
    expect(store.getSnapshot().status).toBe("live");
  });

  it("asks the server every time, never the browser cache", async () => {
    const fetchImpl = vi.fn(() => ok(fixture));
    start(fetchImpl);
    await advance(10);
    expect(fetchImpl.mock.calls[0][1].cache).toBe("no-store");
  });

  it("keeps no copy between visits", async () => {
    start(() => ok(fixture));
    await advance(10);
    store.stop();
    start(down);
    expect(store.getSnapshot()).toMatchObject({ status: "loading", trades: [] });
  });

  it("shows a data age only when the server sends one", async () => {
    start(() => ok(fixture));
    await advance(10);
    expect(store.getSnapshot().asOf).toBeNull();
    store.stop();
    start(() => ok({ ...fixture, as_of: "2026-12-21T04:00:00Z" }));
    await advance(10);
    expect(store.getSnapshot().asOf).toBe("2026-12-21");
  });

  it("refreshes periodically and marks rows stale when a refresh fails", async () => {
    let up = true;
    const fetchImpl = vi.fn(() => (up ? ok(fixture) : down()));
    start(fetchImpl);
    await advance(10);
    const first = store.getSnapshot().checkedAt;
    up = false;
    await advance(REFRESH_EVERY_MS + 100000);
    expect(fetchImpl.mock.calls.length).toBeGreaterThan(1);
    expect(store.getSnapshot()).toMatchObject({ status: "stale", checkedAt: first, refreshing: false });
    expect(store.getSnapshot().trades.length).toBeGreaterThan(0);
    up = true;
    store.getSnapshot().retry();
    await advance(10);
    expect(store.getSnapshot().status).toBe("live");
    expect(store.getSnapshot().checkedAt).toBeGreaterThan(first);
  });

  it("refreshes on return only when the data is old", async () => {
    const fetchImpl = vi.fn(() => ok(fixture));
    start(fetchImpl);
    await advance(10);
    store.refreshIfOld();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + REFRESH_EVERY_MS);
    store.refreshIfOld();
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("survives blocked storage", () => {
    expect(readStoredList(blocked, "k")).toEqual([]);
    expect(() => writeStoredList(blocked, "k", ["a"])).not.toThrow();
  });

  it("reports an empty feed as empty", async () => {
    start(() => ok({ trades: [] }));
    await advance(10);
    expect(store.getSnapshot()).toMatchObject({ status: "live", trades: [], latestFiled: null });
  });

  it.each([
    ["wrong shape", () => ok({ oops: 1 })],
    ["malformed JSON", () => Promise.resolve({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError("bad")) })],
    ["network failure", () => Promise.reject(new TypeError("offline"))],
  ])("ends in error on %s", async (_name, fetchImpl) => {
    start(fetchImpl);
    await advance(100000);
    expect(store.getSnapshot()).toMatchObject({ status: "error", trades: [] });
  });

  it("can stop and start again", async () => {
    start(() => ok(fixture));
    store.stop();
    store.start();
    await advance(10);
    expect(store.getSnapshot().status).toBe("live");
  });

  it("keeps stored lists to unique strings", () => {
    const s = memory({ k: '["a","a",1,"b"]', bad: "{" });
    expect(readStoredList(s, "k")).toEqual(["a", "b"]);
    expect(readStoredList(s, "bad")).toEqual([]);
  });
});
