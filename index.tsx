import { createFileRoute } from "@tanstack/react-router";
import { Check, Flame, Trophy } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { RewardBalance } from "../components/RewardBalance";
import { bestStreak, currentStreak } from "../lib/habits";
import { useHabits } from "../lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today — Daily Tick" },
      { name: "description", content: "Tick off today's habits and watch your streaks grow." },
      { property: "og:title", content: "Today — Daily Tick" },
      { property: "og:description", content: "Tick off today's habits and watch your streaks grow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Today,
});

function Today() {
  const { data, today, toggle, t, prefs } = useHabits();
  const doneCount = data.habits.filter((h) => data.done[h.id]?.includes(today)).length;
  const label = new Date(`${today}T00:00:00Z`).toLocaleDateString(prefs.lang === "ml" ? "ml-IN" : "en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  return (
    <main>
      <PageHeader title={t("Today")} sub={label} />
      <div className="px-5">
        <div className="mb-4"><RewardBalance /></div>
        <div className="mb-5 rounded-2xl bg-secondary p-4">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-3xl font-extrabold">
              {doneCount}/{data.habits.length}
            </span>
            <span className="text-sm text-muted-foreground">{t("done today")}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-heat-0">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${data.habits.length ? (doneCount / data.habits.length) * 100 : 0}%` }}
            />
          </div>
        </div>
        {data.habits.length === 0 && <p className="text-muted-foreground">{t("No habits yet. Add one to start.")}</p>}
        <ul className="space-y-3">
          {data.habits.map((h) => {
            const dates = data.done[h.id] ?? [];
            const done = dates.includes(today);
            return (
              <li key={h.id}>
                <button
                  type="button"
                  aria-pressed={done}
                  aria-label={h.name}
                  onClick={() => toggle(h.id, today)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-4 text-left shadow-xs transition active:scale-[0.98] aria-pressed:border-primary"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: h.color }} />
                      <span className="truncate text-xs font-medium text-muted-foreground">{h.category}</span>
                    </div>
                    <p className="mt-1 truncate text-lg font-bold">{h.name}</p>
                    <div className="mt-1 flex gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1" title={t("Current streak")}>
                        <Flame className="size-4 text-accent" />
                         {currentStreak(dates, today, data.rewards?.coldDays)}
                      </span>
                      <span className="flex items-center gap-1" title={t("Best")}>
                        <Trophy className="size-4" />
                         {bestStreak(dates, data.rewards?.coldDays)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`flex size-16 shrink-0 items-center justify-center rounded-full border-4 transition ${
                      done ? "border-primary bg-primary text-primary-foreground" : "border-border text-transparent"
                    }`}
                  >
                    <Check className="size-9" strokeWidth={3} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
