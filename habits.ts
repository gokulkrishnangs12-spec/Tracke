export type Habit = { id: string; name: string; category: string; color: string };
export type Rewards = { balance: number; earned: string[]; coldDays: string[] };
export type AppData = { habits: Habit[]; done: Record<string, string[]>; rewards?: Rewards };

export function perfectDays(data: AppData, today: string): string[] {
  if (!data.habits.length) return [];
  return [...new Set(data.done[data.habits[0]?.id ?? ""] ?? [])]
    .filter((d) => d <= today && data.habits.every((h) => data.done[h.id]?.includes(d)))
    .sort();
}

/** Milestones are claimed once, including those skipped while the bank is full. */
export function awardRewards(data: AppData, today: string): AppData {
  const old = data.rewards ?? { balance: 0, earned: [], coldDays: [] };
  const earned = new Set(old.earned);
  let balance = old.balance;
  let run = 0;
  let prev = "";
  for (const day of perfectDays(data, today)) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    if (run % 5 === 0 && !earned.has(day)) {
      earned.add(day);
      balance = Math.min(2, balance + 1);
    }
    prev = day;
  }
  return { ...data, rewards: { ...old, balance, earned: [...earned] } };
}

export function changeColdDay(data: AppData, day: string, today: string): AppData {
  const rewards = data.rewards;
  if (!rewards || day > today || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return data;
  if (rewards.coldDays.includes(day)) {
    return { ...data, rewards: { ...rewards, balance: Math.min(2, rewards.balance + 1), coldDays: rewards.coldDays.filter((d) => d !== day) } };
  }
  if (!data.habits.length || rewards.balance < 1 || perfectDays(data, today).includes(day)) return data;
  return { ...data, rewards: { ...rewards, balance: rewards.balance - 1, coldDays: [...rewards.coldDays, day].sort() } };
}

const IST = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Calendar date (YYYY-MM-DD) in India time; days run midnight to midnight IST. */
export function istDate(now: Date = new Date()): string {
  return IST.format(now);
}

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Consecutive done days ending today, or yesterday when today is still open. A missed day resets it to 0. */
export function currentStreak(dates: string[], today: string, coldDays: string[] = []): number {
  const set = new Set(dates);
  const cold = new Set(coldDays);
  let day = set.has(today) || cold.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(day) || cold.has(day)) {
    if (set.has(day) && !cold.has(day)) n++;
    day = addDays(day, -1);
  }
  return n;
}

export function bestStreak(dates: string[], coldDays: string[] = []): number {
  const cold = new Set(coldDays);
  const sorted = [...new Set([...dates, ...coldDays])].sort();
  let best = 0;
  let run = 0;
  let prev = "";
  for (const d of sorted) {
    const count = cold.has(d) ? 0 : 1;
    run = prev && addDays(prev, 1) === d ? run + count : count;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

function esc(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** One row per habit per day from the first logged day to today. */
export function toCsv(data: AppData, today: string): string {
  const all = [...Object.values(data.done).flat(), ...(data.rewards?.coldDays ?? [])].sort();
  const start = all[0] ?? today;
  const rows = ["date,habit,category,colour,done,cold_day"];
  for (let d = start; d <= today; d = addDays(d, 1)) {
    for (const h of data.habits) {
      const done = (data.done[h.id] ?? []).includes(d) ? 1 : 0;
      rows.push([d, h.name, h.category, h.color, String(done), data.rewards?.coldDays.includes(d) ? "1" : "0"].map(esc).join(","));
    }
  }
  return rows.join("\n");
}
