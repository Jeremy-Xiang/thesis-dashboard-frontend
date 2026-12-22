import { describe, expect, it } from "vitest";
import { normalizeRows } from "../src/data/normalize.js";
import { loomModel, crossedOn, crossAt, nearestCrossing, LEAD_DAYS } from "../src/components/loomLayout.js";
import { parseView, writeView } from "../src/components/urlState.js";
import fixture from "./fixtures/congress.json";

const row = (trade_date, filed, transaction = "BUY") => ({
  politician: "Avery Placeholder", transaction, ticker: "ZZZQ", trade_date, filed,
  amount_range: "$1,001 - $15,000", chamber: "house",
});

describe("disclosure loom", () => {
  const { trades } = normalizeRows(fixture.trades);
  const known = trades.filter((t) => t.lagDays != null);
  const day = (m, iso) => Math.round((Date.parse(iso) - Date.parse(m.start)) / 86400000);

  it("draws one thread per row with a known lag and counts the rest", () => {
    const m = loomModel(trades);
    expect(m.threads).toHaveLength(known.length);
    expect(m.shown).toBe(known.length);
    expect(m.excluded).toBe(trades.length - known.length);
    expect(m.excluded).toBeGreaterThan(0);
  });

  it("counts, for every day, exactly the rows traded by then and not yet filed", () => {
    const m = loomModel(trades);
    for (let d = 0; d <= m.span; d++) {
      const iso = m.dateOf(d);
      const waiting = known.filter((t) => t.tradeDate <= iso && iso < t.filedDate);
      expect(m.hidden[d]).toBe(waiting.length);
      expect(m.hiddenLate[d]).toBe(waiting.filter((t) => t.late).length);
      expect(crossedOn(m, d).map((th) => th.trade.id).sort()).toEqual(waiting.map((t) => t.id).sort());
    }
    expect(m.hidden[m.peak]).toBe(Math.max(...m.hidden));
    expect(m.hidden[m.span]).toBe(0);
  });

  it("crosses a thread from its trade day up to the day before it is filed", () => {
    const m = loomModel(normalizeRows([row("2026-09-01", "2026-09-04"), row("2026-09-02", "2026-09-02")]).trades);
    expect(m.hidden).toEqual([1, 1, 1, 0]);
    const [th] = m.threads;
    expect(crossAt(th, 0)).toBeCloseTo(1 / 6);
    expect(crossAt(th, 2)).toBeCloseTo(5 / 6);
  });

  it("keeps the scale when filters remove rows, and counts only the rows kept", () => {
    const all = loomModel(trades);
    const keep = new Set(known.filter((t) => t.side === "sell").map((t) => t.id));
    const m = loomModel(trades, keep);
    expect([m.start, m.span]).toEqual([all.start, all.span]);
    expect(m.threads).toHaveLength(all.threads.length);
    expect(m.shown).toBe(keep.size);
    for (let d = 0; d <= m.span; d++) {
      const iso = m.dateOf(d);
      expect(m.hidden[d]).toBe(known.filter((t) => keep.has(t.id) && t.tradeDate <= iso && iso < t.filedDate).length);
    }
  });

  it("lets a very old trade enter from the left edge instead of stretching the scale", () => {
    const m = loomModel(normalizeRows([row("2024-01-01", "2026-12-01"), row("2026-11-01", "2026-11-05")]).trades);
    expect(m.early).toBe(1);
    expect(m.span).toBeLessThanOrEqual(LEAD_DAYS + 30);
    expect(m.hidden[day(m, "2026-11-10")]).toBe(1);
  });

  it("has nothing to draw when no row has a usable lag", () => {
    expect(loomModel([])).toBeNull();
    expect(loomModel(normalizeRows([row("2026-12-01", "not a date")]).trades)).toBeNull();
  });

  it("picks the bead closest to a height on the line, only within reach", () => {
    const m = loomModel(normalizeRows([row("2026-09-01", "2026-09-11"), row("2026-09-05", "2026-09-07")]).trades);
    const on = crossedOn(m, 5);
    expect(on).toHaveLength(2);
    expect(nearestCrossing(on, 5, 0.5, 0.1)).toBe(m.threads[0]);
    expect(nearestCrossing(on, 5, 0.78, 0.1)).toBe(m.threads[1]);
    expect(nearestCrossing(on, 5, 0.2, 0.1)).toBeNull();
  });
});

describe("view in the URL", () => {
  it("round trips tab and filters and omits defaults", () => {
    const view = { tab: "stocks", q: "avery", side: "sell", chamber: "Senate", following: true, stock: "ZZ" };
    expect(parseView(writeView("", view))).toEqual(view);
    expect(writeView("", parseView(""))).toBe("");
  });

  it("ignores unknown values and keeps unrelated parameters", () => {
    expect(parseView("?tab=nope&side=x&chamber=senate")).toMatchObject({ tab: "tape", side: "all", chamber: "all" });
    expect(writeView("?ref=a&tab=ideas", parseView("?tab=tape"))).toBe("?ref=a");
  });
});
