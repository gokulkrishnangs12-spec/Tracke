import { createFileRoute } from "@tanstack/react-router";
import { Download, Moon, RotateCcw } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { toCsv } from "../lib/habits";
import { useHabits } from "../lib/store";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Daily Tick" },
      { name: "description", content: "Export your data, switch language and theme." },
      { property: "og:title", content: "Settings — Daily Tick" },
      { property: "og:description", content: "Export your data, switch language and theme." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { data, today, prefs, setPrefs, resetToSample, t } = useHabits();

  const exportCsv = () => {
    const blob = new Blob([toCsv(data, today)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `habits-${today}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const row = "flex w-full items-center justify-between gap-3 rounded-2xl border bg-card p-4 font-bold";
  return (
    <main>
      <PageHeader title={t("Settings")} />
      <div className="space-y-3 px-5">
        <button type="button" onClick={exportCsv} className={row}>
          {t("Export CSV")} <Download className="size-5" />
        </button>
        <label className={row}>
          <span className="flex items-center gap-2"><Moon className="size-5" />{t("Dark mode")}</span>
          <input type="checkbox" className="size-6 accent-primary" checked={prefs.dark} onChange={(e) => setPrefs({ dark: e.target.checked })} />
        </label>
        <div className={row}>
          {t("Language")}
          <div className="flex rounded-full bg-muted p-1 text-sm">
            {(["en", "ml"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={prefs.lang === l}
                onClick={() => setPrefs({ lang: l })}
                className="rounded-full px-4 py-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                {l === "en" ? "English" : "മലയാളം"}
              </button>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => confirm(`${t("Reset to sample data")}?`) && resetToSample()} className={`${row} text-destructive`}>
          {t("Reset to sample data")} <RotateCcw className="size-5" />
        </button>
        <p className="pt-2 text-center text-sm text-muted-foreground">{t("Your data stays on this device only.")}</p>
      </div>
    </main>
  );
}
