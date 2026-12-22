import { describe, it, expect, afterEach } from "vitest";
import { parseDate, dayDiff, todayISO } from "../src/data/dates.js";
import { parseRange, parseSide, canonicalName, normalizeRows } from "../src/data/normalize.js";
import { clusters, flowByTicker, medianLag, filedWithin, latestFiled, rankTickers, netSelling } from "../src/data/selectors.js";
import { fmtMoney } from "../src/components/format.js";
import fixture from "./fixtures/congress.json";

const row = (o = {}) => ({
  politician: "Avery Placeholder", transaction: "BUY", ticker: "ZZZQ",
  trade_date: "2026-12-01", filed: "2026-12-10", amount_range: "$1,001 - $15,000",
  chamber: "house", flagged: false, doc_url: null, ...o,
});
const norm = (...rows) => normalizeRows(rows);
const buy = (who, date, o = {}) => row({ politician: who, trade_date: date, filed: date, ...o });
const who = (c) => c.memberIds.join(",");

describe("cluster windows", () => {
  const of = (...rows) => clusters(norm(...rows).trades);
  it("includes trades exactly 30 days apart", () => {
    const [c] = of(buy("A One", "2026-11-01"), buy("B Two", "2026-12-01"));
    expect([c.from, c.to]).toEqual(["2026-11-01", "2026-12-01"]);
  });
  it("excludes trades 31 days apart", () => {
    expect(of(buy("A One", "2026-10-31"), buy("B Two", "2026-12-01"))).toEqual([]);
  });
  it("is not erased by an old outlier, and sums only trades inside the window", () => {
    const [c] = of(
      buy("C Old", "2026-09-12", { amount_range: "$50,001 - $100,000" }),
      buy("A One", "2026-12-01"),
      buy("B Two", "2026-12-03", { amount_range: "$15,001 - $50,000" }),
    );
    expect(who(c)).toBe("a-one,b-two");
    expect(c.trades).toHaveLength(2);
    expect(c.totalMin).toBe(1001 + 15001);
  });
  it("reports the most recent qualifying window", () => {
    const [c] = of(buy("A One", "2026-09-01"), buy("B Two", "2026-09-02"),
      buy("C Three", "2026-12-01"), buy("D Four", "2026-12-02"), buy("E Solo", "2026-12-20", { ticker: "OTHR" }));
    expect(who(c)).toBe("c-three,d-four");
  });
  it("does not count one member buying twice", () => {
    expect(of(buy("A One", "2026-12-01"), buy("A One", "2026-12-02"))).toEqual([]);
  });
  it("counts a spouse with the member", () => {
    expect(of(buy("Nancy Pelosi", "2026-12-01"), buy("Paul Pelosi", "2026-12-02"))).toEqual([]);
  });
  it("ignores sells, other types and unknown dates", () => {
    expect(of(buy("A One", "2026-12-01"), buy("B Two", "2026-12-01", { transaction: "SELL" }),
      buy("C Three", "2026-12-01", { transaction: "EXCHANGE" }), buy("D Four", null))).toEqual([]);
  });
});

describe("range parsing", () => {
  it.each([
    ["$500,001 - $1,000,000", 500001, 1000000],
    ["$1,001-$15,000", 1001, 15000],
    ["$1M - $5M", 1000000, 5000000],
    ["Over $50,000,000", 50000000, null],
    ["$50,000,000 +", 50000000, null],
    ["Spouse/DC Over $1,000,000", 1000000, null],
    ["Under $1,000", null, 1000],
    ["$15,000", 15000, 15000],
    ["", null, null],
    [null, null, null],
    ["undisclosed", null, null],
    ["$5,000 - $1,000", null, null],
    ["$15,001 -", null, null],
    ["$15,001 - ", null, null],
    ["- $50,000", null, null],
  ])("%s", (label, sizeMin, sizeMax) => {
    expect(parseRange(label)).toEqual({ sizeMin, sizeMax });
  });
});

describe("money labels", () => {
  it("never rounds a lower bound up", () => {
    expect([fmtMoney(1050002), fmtMoney(16501), fmtMoney(999999), fmtMoney(50000000)])
      .toEqual(["$1M", "$16K", "$999K", "$50M"]);
  });
});

describe("missing and reversed dates", () => {
  it("never copies one date into the other", () => {
    const [a, b] = norm(row({ trade_date: null }), row({ filed: "" })).trades;
    expect(a).toMatchObject({ tradeDate: null, filedDate: "2026-12-10", lagDays: null, late: false });
    expect(b).toMatchObject({ tradeDate: "2026-12-01", filedDate: null, lagDays: null });
  });
  it("gives no lag when filed is before the trade", () => {
    expect(norm(row({ trade_date: "2026-12-09", filed: "2026-12-02" })).trades[0].lagDays).toBeNull();
  });
  it("marks over 45 days from the dates, not from the flagged field", () => {
    const [a, b, c] = norm(
      row({ trade_date: "2026-10-01", filed: "2026-11-15" }),
      row({ trade_date: "2026-10-01", filed: "2026-11-16" }),
      row({ flagged: true }),
    ).trades;
    expect([a.lagDays, a.late, b.lagDays, b.late, c.late]).toEqual([45, false, 46, true, false]);
  });
  it("rejects impossible dates and reads US style ones", () => {
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("soon")).toBeNull();
    expect(parseDate("2026-12-01T23:59:00Z")).toBe("2026-12-01");
    expect(parseDate("3/5/2026")).toBe("2026-03-05");
  });
  it("leaves unknown lags out of the median", () => {
    const { trades } = norm(row(), row({ trade_date: null }), row({ trade_date: "2026-12-05" }));
    expect(medianLag(trades)).toBe(7);
    expect(medianLag([])).toBeNull();
  });
});

describe("unknown values", () => {
  it("keeps unknown transaction types with their own label", () => {
    const t = norm(row({ transaction: "Exchange" })).trades[0];
    expect(t).toMatchObject({ side: "other", rawSide: "EXCHANGE" });
    expect(parseSide("Sale (Partial)")).toBe("sell");
    expect(parseSide("purchase")).toBe("buy");
    expect(parseSide(undefined)).toBe("other");
  });
  it("counts rows it cannot show", () => {
    const out = norm(row(), row({ ticker: "" }), row({ ticker: "--" }), row({ politician: null }), null, "x");
    expect(out.trades).toHaveLength(1);
    expect(out.skippedCount).toBe(5);
  });
  it("leaves chamber, party and state unknown", () => {
    const [m] = norm(row({ chamber: null })).members;
    expect(m).toMatchObject({ chamber: null, party: null, state: null, committees: [] });
  });
  it("drops document links that are not http", () => {
    expect(norm(row({ doc_url: "javascript:alert(1)" })).trades[0].docUrl).toBeNull();
    expect(norm(row({ doc_url: "https://example.com/a" })).trades[0].docUrl).toBe("https://example.com/a");
  });
  it("gives each row a distinct id, including duplicates", () => {
    const { trades } = norm(row(), row());
    expect(trades[0].id).not.toBe(trades[1].id);
  });
});

describe("name aliases", () => {
  it("joins spellings of one member", () => {
    expect(canonicalName("  Thomas H. Tuberville ")).toBe("Tommy Tuberville");
    const { members } = norm(row({ politician: "Rohit Khanna" }), row({ politician: "Ro Khanna" }));
    expect(members).toHaveLength(1);
  });
});

describe("tickers and counts", () => {
  const { trades } = normalizeRows(fixture.trades);
  it("covers every ticker in the feed", () => {
    expect(Object.keys(flowByTicker(trades)).sort()).toEqual(["AAPL", "LMT", "NFLX", "NVDA", "QQXT", "ZZZQ"]);
    expect(flowByTicker(trades).NFLX).toMatchObject({ buys: 2, sells: 0, members: 2, lastFiled: "2026-12-11" });
    expect(flowByTicker(trades).QQXT).toMatchObject({ buys: 0, sells: 0, others: 1 });
  });
  it("ranks net buying and lists net selling", () => {
    const ranked = rankTickers(trades, "2026-12-22");
    expect(ranked.map((r) => r.ticker)).toContain("NFLX");
    expect(ranked.find((r) => r.ticker === "NFLX").cluster.memberIds).toHaveLength(2);
    expect(netSelling(trades).map((r) => r.ticker)).toEqual(["ZZZQ"]);
  });
  it("finds the latest filing and counts a 7 day window", () => {
    expect(latestFiled(trades)).toBe("2026-12-19");
    expect(filedWithin(trades, "2026-12-22", 7)).toBe(2);
    expect(latestFiled([])).toBeNull();
  });
});

describe("two time zones", () => {
  const before = process.env.TZ;
  afterEach(() => { process.env.TZ = before; });
  it("gives identical results", () => {
    const run = (tz) => {
      process.env.TZ = tz;
      const { trades } = normalizeRows(fixture.trades);
      return JSON.stringify([trades, clusters(trades), rankTickers(trades, "2026-12-22"),
        filedWithin(trades, "2026-12-22", 7), dayDiff("2026-03-07", "2026-03-09")]);
    };
    expect(run("America/Los_Angeles")).toBe(run("Asia/Shanghai"));
  });
  it("takes today from the local calendar", () => {
    const at = new Date("2026-12-22T03:00:00Z");
    process.env.TZ = "America/Los_Angeles";
    expect(todayISO(at)).toBe("2026-12-21");
    process.env.TZ = "Asia/Shanghai";
    expect(todayISO(at)).toBe("2026-12-22");
  });
});
