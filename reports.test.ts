import { describe, expect, it } from "vitest";
import { reportDays, reportSummary } from "../lib/reports";

describe("Report periods", () => {
  it("includes seven days in a weekly review across month boundaries", () => {
    expect(reportDays("week", "2026-11-03", "2026-11-28")).toEqual([
      "2026-10-28", "2026-10-29", "2026-10-30", "2026-10-31", "2026-11-01", "2026-11-02", "2026-11-03",
    ]);
  });
  it("reviews the current calendar month only through today", () => {
    const days = reportDays("month", "2026-11-01", "2026-11-28");
    expect(days).toHaveLength(28);
    expect(days[0]).toBe("2026-11-01");
    expect(days.at(-1)).toBe("2026-11-28");
  });
  it("includes every day of a past month including leap February", () => {
    const days = reportDays("month", "2024-02-01", "2026-11-28");
    expect(days).toHaveLength(29);
    expect(days.at(-1)).toBe("2024-02-29");
  });
});

describe("Report totals", () => {
  it("reports Cold Day usage without fabricating completions", () => {
    const result = reportSummary({
      habits: [{ id: "a", name: "Read", category: "Learning", color: "green" }],
      done: { a: ["2026-11-01", "2026-11-03", "2026-10-31"] },
      rewards: { balance: 1, earned: [], coldDays: ["2026-11-02", "2026-10-30"] },
    }, ["2026-11-01", "2026-11-02", "2026-11-03"]);
    expect(result.completed).toBe(2);
    expect(result.total).toBe(3);
    expect(result.percentage).toBe(67);
    expect(result.coldDays).toEqual(["2026-11-02"]);
    expect(result.habits[0]?.completed).toBe(2);
    expect(result.bestDay).toBe("2026-11-01");
  });
  it("handles no habits without a misleading best day", () => {
    const result = reportSummary({ habits: [], done: {} }, ["2026-11-01"]);
    expect(result.percentage).toBe(0);
    expect(result.bestDay).toBeUndefined();
  });
});