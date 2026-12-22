import { describe, expect, it } from "vitest";
import { normalizeRows } from "../src/data/normalize.js";
import { lagLayout, nearestMark, MARK } from "../src/components/lagLayout.js";
import { parseView, writeView } from "../src/components/urlState.js";
import fixture from "./fixtures/congress.json";

const row = (trade_date, filed, transaction = "BUY") => ({
  politician: "Avery Placeholder", transaction, ticker: "ZZZQ", trade_date, filed,
  amount_range: "$1,001 - $15,000", chamber: "house",
});

describe("disclosure lag layout", () => {
  const { trades } = normalizeRows(fixture.trades);

  it("draws one mark per row with a known lag and counts the rest", () => {
    const known = trades.filter((t) => t.lagDays != null).length;
    const l = lagLayout(trades, 800);
    expect(l.marks).toHaveLength(known);
    expect(l.excluded).toBe(trades.length - known);
    expect(l.excluded).toBeGreaterThan(0);
  });

  it("keeps 45 day marks before the line and 46 day marks after it, clear of it", () => {
    const made = normalizeRows([row("2026-09-01", "2026-10-16"), row("2026-09-01", "2026-10-17")]).trades;
    for (const width of [280, 340, 900]) {
      const l = lagLayout(made, width);
      const [at45, at46] = l.marks;
      expect(at45.x + MARK / 2).toBeLessThan(l.limitX);
      expect(at46.x - MARK / 2).toBeGreaterThan(l.limitX);
      expect(l.late).toBe(1);
    }
  });

  it("keeps very long lags on screen in an overflow column", () => {
    const made = normalizeRows([row("2025-01-01", "2026-12-01"), row("2026-11-01", "2026-11-05")]).trades;
    const l = lagLayout(made, 340);
    expect(l.overX).not.toBeNull();
    expect(Math.max(...l.marks.map((m) => m.x))).toBeLessThanOrEqual(340);
  });

  it("stays within its height with thousands of rows on one day", () => {
    const made = normalizeRows(Array.from({ length: 2000 }, () => row("2026-11-01", "2026-11-20"))).trades;
    const l = lagLayout(made, 340);
    expect(l.marks).toHaveLength(2000);
    expect(l.plotH).toBeLessThanOrEqual(132);
    expect(Math.min(...l.marks.map((m) => m.y))).toBeGreaterThanOrEqual(0);
  });

  it("never partly overlaps columns, and stacks buys under sells", () => {
    const made = normalizeRows(Array.from({ length: 400 }, (_, i) =>
      row("2026-06-01", new Date(Date.UTC(2026, 5, 1 + (i % 130))).toISOString().slice(0, 10), i % 2 ? "BUY" : "SELL"))).trades;
    for (const width of [280, 341, 866]) {
      const l = lagLayout(made, width);
      const xs = [...new Set(l.marks.map((m) => m.x))].sort((a, b) => a - b);
      xs.slice(1, -1).forEach((v, i) => expect(v - xs[i]).toBeGreaterThanOrEqual(MARK - 1e-9));
      for (const v of xs) {
        const col = l.marks.filter((m) => m.x === v).sort((a, b) => b.y - a.y).map((m) => m.trade.side);
        expect(col).toEqual([...col].sort());
      }
    }
  });

  it("finds the closest mark only when one is near", () => {
    const marks = [{ x: 10, y: 10 }, { x: 20, y: 10 }];
    expect(nearestMark(marks, 19, 10)).toBe(1);
    expect(nearestMark(marks, 200, 10)).toBe(-1);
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
