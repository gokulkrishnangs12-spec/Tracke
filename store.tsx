import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { awardRewards, changeColdDay, istDate, type AppData, type Habit } from "./habits";
import { sampleData } from "./sample-data";
import { translate, type Lang } from "./i18n";

const DATA_KEY = "habit-tracker:data";
const PREF_KEY = "habit-tracker:prefs";
type Prefs = { dark: boolean; lang: Lang };

type Store = {
  data: AppData;
  prefs: Prefs;
  today: string;
  toggle: (habitId: string, date: string) => void;
  saveHabit: (h: Habit) => void;
  deleteHabit: (id: string) => void;
  resetToSample: () => void;
  toggleColdDay: (date: string) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  t: (key: string) => string;
};

const Ctx = createContext<Store | null>(null);

function load<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function HabitProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppData>(sampleData);
  const [prefs, setPrefsState] = useState<Prefs>({ dark: false, lang: "en" });
  const [today, setToday] = useState(() => istDate());

  useEffect(() => {
    // First open: the sample 30-day log is imported and saved to this device.
    const saved = load<AppData>(DATA_KEY);
    setData(awardRewards(saved ?? sampleData, istDate()));
    const p = load<Prefs>(PREF_KEY);
    if (p) setPrefsState(p);
    setToday(istDate());
    setReady(true);
    const id = setInterval(() => setToday(istDate()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(DATA_KEY, JSON.stringify(data));
  }, [data, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    document.documentElement.classList.toggle("dark", prefs.dark);
    document.documentElement.lang = prefs.lang;
  }, [prefs, ready]);

  const toggle = useCallback((habitId: string, date: string) => {
    setData((d) => {
      const list = d.done[habitId] ?? [];
      const next = list.includes(date) ? list.filter((x) => x !== date) : [...list, date];
      return awardRewards({ ...d, done: { ...d.done, [habitId]: next } }, istDate());
    });
  }, []);

  const saveHabit = useCallback((h: Habit) => {
    setData((d) => {
      const exists = d.habits.some((x) => x.id === h.id);
      return {
        ...d,
        habits: exists ? d.habits.map((x) => (x.id === h.id ? h : x)) : [...d.habits, h],
      };
    });
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setData((d) => {
      const { [id]: _removed, ...rest } = d.done;
      return { ...d, habits: d.habits.filter((h) => h.id !== id), done: rest };
    });
  }, []);

  const value: Store = {
    data,
    prefs,
    today,
    toggle,
    saveHabit,
    deleteHabit,
    resetToSample: () => setData(awardRewards(sampleData, istDate())),
    toggleColdDay: (date) => setData((d) => changeColdDay(d, date, istDate())),
    setPrefs: (p) => setPrefsState((old) => ({ ...old, ...p })),
    t: (k) => translate(prefs.lang, k),
  };

  if (!ready) return <div className="min-h-screen bg-background" />;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHabits(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useHabits must be used inside HabitProvider");
  return s;
}
