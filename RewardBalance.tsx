import { Snowflake } from "lucide-react";
import { useHabits } from "../lib/store";

export function RewardBalance() {
  const { data, t } = useHabits();
  return (
    <div className="flex items-center justify-between gap-3 border-b border-cold/30 py-3 text-cold" role="status">
      <span className="flex items-center gap-2 text-sm font-bold"><Snowflake className="size-5" />{t("Cold Days saved")}</span>
      <span className="text-lg font-bold tabular-nums">{data.rewards?.balance ?? 0} / 2</span>
    </div>
  );
}