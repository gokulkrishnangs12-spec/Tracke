import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { bestStreak, currentStreak, type Habit } from "../lib/habits";
import { useHabits } from "../lib/store";

export const Route = createFileRoute("/habits")({
  head: () => ({
    meta: [
      { title: "Habits — Daily Tick" },
      { name: "description", content: "Add, edit and remove your habits and categories." },
      { property: "og:title", content: "Habits — Daily Tick" },
      { property: "og:description", content: "Add, edit and remove your habits and categories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Habits,
});

const COLOURS = ["#2e9c8a", "#e8862e", "#8a5cd6", "#111a33", "#d4600c", "#d6336c", "#3b82f6"];

function Habits() {
  const { data, today, saveHabit, deleteHabit, t } = useHabits();
  const [editing, setEditing] = useState<Habit | null>(null);
  const categories = [...new Set(data.habits.map((h) => h.category))];

  return (
    <main>
      <PageHeader title={t("Habits")} />
      <div className="space-y-3 px-5">
        <button
          type="button"
          onClick={() => setEditing({ id: `h${Date.now()}`, name: "", category: categories[0] ?? "", color: COLOURS[0] ?? "" })}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary p-4 font-bold text-primary-foreground"
        >
          <Plus className="size-5" /> {t("Add habit")}
        </button>
        {editing && (
          <HabitForm
            habit={editing}
            categories={categories}
            onCancel={() => setEditing(null)}
            onSave={(h) => {
              saveHabit(h);
              setEditing(null);
            }}
          />
        )}
        <ul className="space-y-3">
          {data.habits.map((h) => {
            const dates = data.done[h.id] ?? [];
            return (
              <li key={h.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border bg-card p-4">
                <div className="min-w-0">
                  <p className="truncate font-bold">{h.name}</p>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: h.color }} />
                    <span className="truncate">{h.category}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("Current streak")}: {currentStreak(dates, today, data.rewards?.coldDays)} · {t("Best")}: {bestStreak(dates, data.rewards?.coldDays)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" aria-label={`${t("Edit")} ${h.name}`} onClick={() => setEditing(h)} className="rounded-full p-3 hover:bg-muted">
                    <Pencil className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${t("Delete")} ${h.name}`}
                    onClick={() => confirm(t("Delete this habit and its history?")) && deleteHabit(h.id)}
                    className="rounded-full p-3 text-destructive hover:bg-muted"
                  >
                    <Trash2 className="size-5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}

function HabitForm({
  habit,
  categories,
  onSave,
  onCancel,
}: {
  habit: Habit;
  categories: string[];
  onSave: (h: Habit) => void;
  onCancel: () => void;
}) {
  const { t } = useHabits();
  const [h, setH] = useState(habit);
  const field = "w-full rounded-xl border bg-background px-3 py-3 text-base";
  return (
    <form
      className="space-y-3 rounded-2xl border-2 border-primary bg-card p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (h.name.trim() && h.category.trim()) onSave({ ...h, name: h.name.trim(), category: h.category.trim() });
      }}
    >
      <label className="block text-sm font-medium">
        {t("Name")}
        <input required className={field} value={h.name} onChange={(e) => setH({ ...h, name: e.target.value })} />
      </label>
      <label className="block text-sm font-medium">
        {t("Category")}
        <input required list="cats" className={field} value={h.category} onChange={(e) => setH({ ...h, category: e.target.value })} />
        <datalist id="cats">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>
      <fieldset>
        <legend className="text-sm font-medium">{t("Colour")}</legend>
        <div className="mt-1 flex gap-2">
          {COLOURS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              aria-pressed={h.color === c}
              onClick={() => setH({ ...h, color: c })}
              className="size-9 rounded-full ring-offset-2 ring-offset-card aria-pressed:ring-3 aria-pressed:ring-ring"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex gap-2">
        <button type="submit" className="flex-1 rounded-xl bg-primary p-3 font-bold text-primary-foreground">{t("Save")}</button>
        <button type="button" onClick={onCancel} className="flex-1 rounded-xl bg-secondary p-3 font-bold">{t("Cancel")}</button>
      </div>
    </form>
  );
}
