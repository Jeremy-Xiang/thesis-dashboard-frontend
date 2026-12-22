import { describe, it, expect } from "vitest";
import { buildLiveData } from "../src/data/normalize.js";
import fixture from "./fixtures/congress.json";

describe("fixture", () => {
  it("parses synthetic rows", () => {
    const { trades, members } = buildLiveData(fixture.trades, new Date("2026-12-22T08:00:00Z"));
    expect(trades.length).toBe(9);
    expect(members.map((m) => m.name)).toContain("Avery Placeholder");
  });
});
