import { cn } from "@barber/lib/utils";
import type { TierId } from "@barber/types";

const styles: Record<TierId, string> = {
  bronze: "bg-amber-700/15 text-amber-700 dark:text-amber-300 ring-amber-700/30",
  silver: "bg-slate-400/15 text-slate-600 dark:text-slate-300 ring-slate-400/30",
  gold: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 ring-yellow-500/40",
};

export function TierBadge({ tier, className }: { tier: TierId; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset capitalize",
        styles[tier],
        className
      )}
    >
      {tier}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 ring-emerald-500/30",
    paused: "bg-amber-500/15 text-amber-700 dark:text-amber-400 ring-amber-500/30",
    cancelled: "bg-rose-500/15 text-rose-700 dark:text-rose-400 ring-rose-500/30",
    paid: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 ring-emerald-500/30",
    failed: "bg-rose-500/15 text-rose-700 dark:text-rose-400 ring-rose-500/30",
    refunded: "bg-slate-500/15 text-slate-700 dark:text-slate-400 ring-slate-500/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset capitalize",
        map[status] ?? "bg-muted text-muted-foreground ring-border"
      )}
    >
      {status}
    </span>
  );
}
