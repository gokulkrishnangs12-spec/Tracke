import { describe, expect, it } from "vitest";
import { addDays, awardRewards, bestStreak, changeColdDay, currentStreak, istDate, toCsv, type AppData } from "../lib/habits";

describe("streaks", () => {
  it("a missed day resets the current streak to 0", () => {
    expect(currentStreak(["2026-11-20", "2026-11-21"], "2026-11-23")).toBe(0);
  });
  it("counts consecutive days ending today", () => {
    expect(currentStreak(["2026-11-21", "2026-11-22", "2026-11-23"], "2026-11-23")).toBe(3);
  });
  it("keeps yesterday's streak while today is still open", () => {
    expect(currentStreak(["2026-11-21", "2026-11-22"], "2026-11-23")).toBe(2);
  });
  it("best streak is the longest run", () => {
    expect(bestStreak(["2026-11-01", "2026-11-02", "2026-11-04", "2026-11-05", "2026-11-06"])).toBe(3);
  });
});

describe("India time days", () => {
  it("18:29 UTC is still the same IST day, 18:30 UTC is the next", () => {
    expect(istDate(new Date("2026-11-28T18:29:00Z"))).toBe("2026-11-28");
    expect(istDate(new Date("2026-11-28T18:30:00Z"))).toBe("2026-11-29");
  });
});

const completed = (count: number): AppData => ({
  habits: [{ id: "a", name: "Read", category: "Learning", color: "green" }, { id: "b", name: "Walk", category: "Health", color: "green" }],
  done: {
    a: Array.from({ length: count }, (_, i) => addDays("2026-11-01", i)),
    b: Array.from({ length: count }, (_, i) => addDays("2026-11-01", i)),
  },
});

describe("Cold Day rewards", () => {
  it("earns one pass on the fifth fully completed consecutive day, not the fourth", () => {
    expect(awardRewards(completed(4), "2026-11-28").rewards?.balance).toBe(0);
    expect(awardRewards(completed(5), "2026-11-28").rewards?.balance).toBe(1);
  });
  it("requires every habit to be complete", () => {
    const data = completed(5);
    data.done['b'] = ["2026-11-01"];
    expect(awardRewards(data, "2026-11-28").rewards?.balance).toBe(0);
  });
  it("banks at most two and never reclaims capped milestones after spending", () => {
    const data = awardRewards(completed(15), "2026-11-28");
    expect(data.rewards?.balance).toBe(2);
    const spent = changeColdDay(data, "2026-11-16", "2026-11-28");
    expect(awardRewards(spent, "2026-11-28").rewards?.balance).toBe(1);
  });
  it("does not award twice after reload or repeated ticks on the same milestone", () => {
    const data = awardRewards(completed(5), "2026-11-28");
    expect(awardRewards(JSON.parse(JSON.stringify(data)) as AppData, "2026-11-28").rewards?.balance).toBe(1);
    const unticked = { ...data, done: { ...data.done, b: ["2026-11-01"] } };
    expect(awardRewards({ ...unticked, done: data.done }, "2026-11-28").rewards?.balance).toBe(1);
  });
  it("an incomplete day breaks the perfect-day earning run", () => {
    const data = completed(6);
    data.done['b'] = data.done['b']?.filter((d) => d !== "2026-11-03") ?? [];
    expect(awardRewards(data, "2026-11-28").rewards?.balance).toBe(0);
  });
  it("future completions and empty habits cannot earn rewards", () => {
    expect(awardRewards(completed(5), "2026-11-04").rewards?.balance).toBe(0);
    expect(awardRewards({ habits: [], done: {} }, "2026-11-28").rewards?.balance).toBe(0);
  });
  it("spends one pass for an incomplete day without completing tasks", () => {
    const data = awardRewards(completed(5), "2026-11-28");
    const spent = changeColdDay(data, "2026-11-06", "2026-11-28");
    expect(spent.rewards?.balance).toBe(0);
    expect(spent.rewards?.coldDays).toEqual(["2026-11-06"]);
    expect(spent.done).toEqual(data.done);
  });
  it("rejects future, fully complete, and unbanked days", () => {
    const data = awardRewards(completed(5), "2026-11-28");
    expect(changeColdDay(data, "2026-11-29", "2026-11-28")).toEqual(data);
    expect(changeColdDay(data, "2026-11-01", "2026-11-28")).toEqual(data);
    const empty = awardRewards(completed(0), "2026-11-28");
    expect(changeColdDay(empty, "2026-11-06", "2026-11-28")).toEqual(empty);
  });
  it("removing a Cold Day refunds its pass without exceeding two", () => {
    const data = awardRewards(completed(5), "2026-11-28");
    const spent = changeColdDay(data, "2026-11-06", "2026-11-28");
    expect(changeColdDay(spent, "2026-11-06", "2026-11-28").rewards).toEqual(data.rewards);
    const full = { ...spent, rewards: { balance: 2, coldDays: ["2026-11-06"], earned: [] } };
    expect(changeColdDay(full, "2026-11-06", "2026-11-28").rewards?.balance).toBe(2);
  });
  it("bridges current and best streaks without adding a day", () => {
    const dates = ["2026-11-01", "2026-11-02", "2026-11-04"];
    const cold = ["2026-11-03"];
    expect(currentStreak(dates, "2026-11-04", cold)).toBe(3);
    expect(bestStreak(dates, cold)).toBe(3);
    expect(currentStreak(dates, "2026-11-03", cold)).toBe(2);
    expect(currentStreak(dates, "2026-11-07", cold)).toBe(0);
  });
  it("cold days never inflate counts even when individual habits were completed", () => {
    expect(currentStreak(["2026-11-01", "2026-11-02"], "2026-11-02", ["2026-11-02"])).toBe(1);
    expect(bestStreak([], ["2026-11-01", "2026-11-02"])).toBe(0);
  });
  it("exports the frozen date separately from completion", () => {
    const data = changeColdDay(awardRewards(completed(5), "2026-11-28"), "2026-11-06", "2026-11-28");
    expect(toCsv(data, "2026-11-06")).toContain("2026-11-06,Read,Learning,green,0,1");
  });
});
