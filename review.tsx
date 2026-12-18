import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Snowflake } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { RewardBalance } from "../components/RewardBalance";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { addDays } from "../lib/habits";
import { reportDays, reportSummary, type ReportPeriod } from "../lib/reports";
import { useHabits } from "../lib/store";

export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Reports — Daily Tick" },
      { name: "description", content: "Review weekly and monthly habit completion and Cold Day usage." },
      { property: "og:title", content: "Reports — Daily Tick" },
      { property: "og:description", content: "Review weekly and monthly habit completion and Cold Day usage." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Review,
});

function Review() {
  const { data, today, t, prefs } = useHabits();
  const [period, setPeriod] = useState<ReportPeriod>("week");
  const [weekEnd, setWeekEnd] = useState<string | null>(null);
  const [month, setMonth] = useState<string | null>(null);
  const anchor = period === "week" ? weekEnd ?? today : month ?? `${today.slice(0, 7)}-01`;
  const days = reportDays(period, anchor, today);
  const summary = reportSummary(data, days);
  const fmt = (d: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${d}T00:00:00Z`).toLocaleDateString(prefs.lang === "ml" ? "ml-IN" : "en-IN", { ...options, timeZone: "UTC" });
  const range = period === "month"
    ? fmt(anchor, { month: "long", year: "numeric" })
    : `${fmt(days[0] ?? anchor, { day: "numeric", month: "short" })} – ${fmt(anchor, { day: "numeric", month: "short", year: "numeric" })}`;
  const atCurrent = period === "week" ? anchor >= today : anchor.slice(0, 7) >= today.slice(0, 7);
  const move = (direction: number) => {
    if (period === "week") {
      const next = addDays(anchor, direction * 7);
      setWeekEnd(next > today ? today : next);
    } else {
      const next = new Date(`${anchor}T00:00:00Z`);
      next.setUTCMonth(next.getUTCMonth() + direction);
      setMonth(next.toISOString().slice(0, 10));
    }
  };
  const offset = period === "month" ? new Date(`${days[0] ?? anchor}T00:00:00Z`).getUTCDay() : 0;

  return (
    <main>
      <PageHeader title={t("Reports")} />
      <div className="space-y-6 px-5">
        <Tabs value={period} onValueChange={(value) => { if (value === "week" || value === "month") setPeriod(value); }}>
          <TabsList className="grid h-11 w-full grid-cols-2" aria-label={t("Reports")}>
            <TabsTrigger value="week" className="h-full">{t("Week")}</TabsTrigger>
            <TabsTrigger value="month" className="h-full">{t("Month")}</TabsTrigger>
          </TabsList>
          <TabsContent value={period} className="mt-4 space-y-6">
            <div className="flex items-center justify-between gap-2">
              <Button variant="ghost" size="icon" onClick={() => move(-1)} aria-label={t("Previous period")} title={t("Previous period")} className="shrink-0"><ChevronLeft /></Button>
              <div className="min-w-0 text-center">
                <h2 className="text-sm font-bold">{t(period === "week" ? "Weekly review" : "Monthly review")}</h2>
                <p className="text-xs text-muted-foreground">{range}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => move(1)} disabled={atCurrent} aria-label={t("Next period")} title={t("Next period")} className="shrink-0"><ChevronRight /></Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-primary p-4 text-primary-foreground">
                <p className="text-sm">{t("Completion")}</p>
                <p className="font-display text-4xl font-extrabold tabular-nums">{summary.percentage}%</p>
                <p className="mt-1 text-xs">{summary.completed} / {summary.total} {t("completed tasks")}</p>
              </div>
              <div className="rounded-2xl bg-secondary p-4">
                <p className="text-sm text-muted-foreground">{t("Best day")}</p>
                <p className="mt-2 font-display text-2xl font-extrabold">{summary.bestDay ? fmt(summary.bestDay, { weekday: "short", day: "numeric" }) : "—"}</p>
              </div>
            </div>
            <section aria-label={t("Daily completion")}>
              <h2 className="mb-3 text-sm font-bold">{t("Daily completion")}</h2>
              <div className="grid grid-cols-7 gap-1.5">
                {period === "month" && Array.from({ length: 7 }, (_, i) => (
                  <span key={`weekday-${i}`} className="pb-1 text-center text-xs text-muted-foreground">{fmt(addDays("2026-11-01", i), { weekday: "narrow" })}</span>
                ))}
                {Array.from({ length: offset }, (_, i) => <span key={`offset-${i}`} />)}
                {summary.perDay.map(({ day, completed, cold }) => (
                  <div key={day} title={`${fmt(day, { dateStyle: "medium" })}: ${completed}/${data.habits.length}${cold ? ` · ${t("Cold Day")}` : ""}`}
                    className={`flex aspect-square min-w-0 flex-col items-center justify-center gap-0.5 rounded-md text-xs ${cold ? "bg-cold-background text-cold" : completed === 0 ? "bg-heat-0 text-muted-foreground" : completed === data.habits.length ? "bg-primary text-primary-foreground" : "bg-primary/20 text-foreground"}`}>
                    {period === "week" && <span className="text-[10px]">{fmt(day, { weekday: "narrow" })}</span>}
                    <span className="font-semibold">{fmt(day, { day: "numeric" })}</span>
                    {cold ? <Snowflake className="size-3" aria-label={t("Cold Day")} /> : <span className="text-[9px] tabular-nums">{completed}/{data.habits.length}</span>}
                  </div>
                ))}
              </div>
            </section>
            <section aria-label={t("Habit breakdown")}>
              <h2 className="mb-2 text-sm font-bold">{t("Habit breakdown")}</h2>
              {summary.habits.length === 0 && <p className="text-sm text-muted-foreground">{t("No habits to report yet")}</p>}
              <div className="divide-y">
                {summary.habits.map((habit) => (
                  <div key={habit.id} className="py-3">
                    <div className="mb-2 flex items-start justify-between gap-3 text-sm">
                      <div className="min-w-0"><p className="break-words font-medium">{habit.name}</p><p className="text-xs text-muted-foreground">{habit.category}</p></div>
                      <span className="shrink-0 tabular-nums">{habit.completed} / {days.length}</span>
                    </div>
                    <progress aria-label={habit.name} value={habit.completed} max={days.length || 1} className="block h-2 w-full overflow-hidden rounded-full border-0 bg-heat-0 [&::-webkit-progress-bar]:bg-heat-0 [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary" />
                  </div>
                ))}
              </div>
            </section>
            <section className="border-t pt-4" aria-label={t("Cold Day rewards")}>
              <h2 className="flex items-center gap-2 text-sm font-bold"><Snowflake className="size-4 text-cold" />{t("Cold Day rewards")}</h2>
              <RewardBalance />
              <div className="flex items-center justify-between gap-3 py-3 text-sm"><span>{t("Cold Days used")}</span><span className="font-bold tabular-nums">{summary.coldDays.length}</span></div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {summary.coldDays.length ? summary.coldDays.map((day) => fmt(day, { day: "numeric", month: "short" })).join(" · ") : t("No Cold Days used in this period")}
              </p>
              <div className="mt-4 space-y-2 text-xs leading-relaxed text-muted-foreground">
                <p>{t("Every 5 consecutive days with all habits completed earns 1 Cold Day. Bank up to 2.")}</p>
                <p>{t("A Cold Day preserves your streak without adding a day or completing any tasks.")}</p>
                <p>{t("Use a saved Cold Day on an incomplete date in Calendar; it is marked with a snowflake.")}</p>
                <p>{t("Cold Days do not increase completion percentages.")}</p>
              </div>
            </section>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
