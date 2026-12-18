import { addDays, type AppData } from "./habits";

export type ReportPeriod = "week" | "month";

/** Weeks end at the selected date; calendar months exclude future days. */
export function reportDays(period: ReportPeriod, anchor: string, today: string): string[] {
  const start = period === "week" ? addDays(anchor, -6) : `${anchor.slice(0, 7)}-01`;
  const nextMonth = new Date(`${start}T00:00:00Z`);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  const end = period === "week" ? anchor : addDays(nextMonth.toISOString().slice(0, 10), -1);
  const days: string[] = [];
  for (let day = start; day <= end && day <= today; day = addDays(day, 1)) days.push(day);
  return days;
}

/** Cold Days remain separate from real task completions. */
export function reportSummary(data: AppData, days: string[]) {
  const perDay = days.map((day) => ({
    day,
    completed: data.habits.filter((h) => data.done[h.id]?.includes(day)).length,
    cold: data.rewards?.coldDays.includes(day) ?? false,
  }));
  const completed = perDay.reduce((sum, day) => sum + day.completed, 0);
  const total = data.habits.length * days.length;
  const best = perDay.reduce<(typeof perDay)[number] | undefined>((best, day) =>
    day.completed > (best?.completed ?? 0) ? day : best, undefined);
  return {
    perDay,
    completed,
    total,
    percentage: total ? Math.round(completed / total * 100) : 0,
    bestDay: best?.day,
    coldDays: perDay.filter((day) => day.cold).map((day) => day.day),
    habits: data.habits.map((habit) => ({
      ...habit,
      completed: days.filter((day) => data.done[habit.id]?.includes(day)).length,
    })),
  };
}