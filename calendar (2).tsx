import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Snowflake } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { RewardBalance } from "../components/RewardBalance";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { addDays } from "../lib/habits";
import { useHabits } from "../lib/store";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — Daily Tick" },
      { name: "description", content: "A monthly heatmap of your completed habits." },
      { property: "og:title", content: "Calendar — Daily Tick" },
      { property: "og:description", content: "A monthly heatmap of your completed habits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const { data, today, t, prefs, toggleColdDay } = useHabits();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [habitId, setHabitId] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);
  const coldDays = data.rewards?.coldDays ?? [];
  const balance = data.rewards?.balance ?? 0;
  const selectedCold = selected !== null && coldDays.includes(selected);
  const selectedComplete = data.habits.length > 0 && data.habits.every((h) => selected !== null && data.done[h.id]?.includes(selected));
  const locale = prefs.lang === "ml" ? "ml-IN" : "en-IN";

  const first = `${month}-01`;
  const startDow = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday first
  const days: string[] = [];
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d);
  const shown = habitId === "all" ? data.habits : data.habits.filter((h) => h.id === habitId);
  const ratio = (d: string) =>
    shown.length ? shown.filter((h) => data.done[h.id]?.includes(d)).length / shown.length : 0;
  const shift = (n: number) => {
    const dt = new Date(`${first}T00:00:00Z`);
    dt.setUTCMonth(dt.getUTCMonth() + n);
    setMonth(dt.toISOString().slice(0, 7));
  };
  const title = new Date(`${first}T00:00:00Z`).toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.UTC(2026, 10, 23 + i)).toLocaleDateString(locale, { weekday: "narrow", timeZone: "UTC" }),
  );

  return (
    <main>
      <PageHeader title={t("Calendar")} />
      <div className="space-y-4 px-5">
        <RewardBalance />
        <select
          aria-label={t("Habits")}
          value={habitId}
          onChange={(e) => setHabitId(e.target.value)}
          className="w-full rounded-xl border bg-card px-3 py-3 text-base"
        >
          <option value="all">{t("All habits")}</option>
          {data.habits.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>
        <div className="rounded-2xl border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <Button type="button" variant="ghost" size="icon" aria-label="Previous month" title="Previous month" onClick={() => shift(-1)}><ChevronLeft /></Button>
            <h2 className="font-display text-xl font-bold">{title}</h2>
            <Button type="button" variant="ghost" size="icon" aria-label="Next month" title="Next month" onClick={() => shift(1)}><ChevronRight /></Button>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-muted-foreground">
            {weekdays.map((w, i) => <div key={i}>{w}</div>)}
            {Array.from({ length: startDow }, (_, i) => <div key={`b${i}`} />)}
            {days.map((d) => {
              const r = ratio(d);
              const future = d > today;
              const cold = coldDays.includes(d);
              return (
                <Button
                  key={d}
                  type="button"
                  variant="ghost"
                  disabled={future}
                  aria-label={`${d}: ${cold ? t("Cold Day") : `${Math.round(r * 100)}%`}`}
                  title={`${d}: ${cold ? t("Cold Day") : `${Math.round(r * 100)}%`}`}
                  onClick={() => setSelected(d)}
                  className={`relative flex h-auto min-w-0 aspect-square flex-col items-center justify-center gap-0 rounded-lg p-0 text-sm font-medium ${
                    cold ? "bg-cold-background text-cold hover:bg-cold-background" : future ? "bg-muted/40 text-muted-foreground/50" : r === 0 ? "bg-heat-0 text-foreground" : r > 0.5 ? "text-primary-foreground" : "text-foreground"
                  } ${d === today ? "ring-2 ring-accent" : ""}`}
                  style={!cold && !future && r > 0 ? { backgroundColor: `color-mix(in oklab, var(--primary) ${25 + r * 75}%, var(--heat-0))` } : undefined}
                >
                  {Number(d.slice(8))}
                  {cold && <Snowflake className="size-3" />}
                </Button>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
            <span className="mr-auto flex items-center gap-1 text-cold"><Snowflake className="size-4" />{t("Cold Day")}</span>
            {t("Less")}
            {[0, 0.25, 0.5, 0.75, 1].map((r) => (
              <span key={r} className="size-4 rounded" style={{ backgroundColor: r ? `color-mix(in oklab, var(--primary) ${25 + r * 75}%, var(--heat-0))` : "var(--heat-0)" }} />
            ))}
            {t("More")}
          </div>
        </div>
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-lg">
          <DialogTitle className="flex items-center gap-2"><Snowflake className="size-5 text-cold" />{t("Cold Day")}</DialogTitle>
          <DialogDescription>{selected} · {selectedCold ? t("Streak preserved") : selectedComplete ? t("All habits completed") : `${t("Cold Days saved")}: ${balance} / 2`}</DialogDescription>
          <Button
            type="button"
            disabled={!selectedCold && (selectedComplete || !data.habits.length || balance === 0)}
            onClick={() => { if (selected) toggleColdDay(selected); setSelected(null); }}
          >
            <Snowflake />{selectedCold ? t("Remove Cold Day") : balance === 0 ? t("No Cold Days saved") : t("Use Cold Day")}
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
