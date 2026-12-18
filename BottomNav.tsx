import { Link } from "@tanstack/react-router";
import { CalendarDays, CheckCircle2, ListChecks, Settings, TrendingUp } from "lucide-react";
import { useHabits } from "../lib/store";

const items = [
  { to: "/", label: "Today", icon: CheckCircle2 },
  { to: "/habits", label: "Habits", icon: ListChecks },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/review", label: "Reports", icon: TrendingUp },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function BottomNav() {
  const { t } = useHabits();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t bg-card/95 backdrop-blur-md">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: true }}
              className="flex flex-col items-center gap-1 py-3 text-[11px] font-medium text-muted-foreground data-[status=active]:text-primary"
            >
              <Icon className="size-6" />
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
