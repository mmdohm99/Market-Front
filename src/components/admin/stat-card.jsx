import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/**
 * KPI tile: label, headline value, and change vs the previous period
 * (arrow icon + signed number, so direction never relies on color alone).
 */
function StatCard({ label, value, change, changeSuffix = "%", icon: Icon, tint = "bg-tint-pink", hint, isLoading, invert = false }) {
  const { t } = useT();
  const hasChange = typeof change === "number" && Number.isFinite(change);
  const up = change > 0;
  const flat = change === 0;
  const good = invert ? !up : up;
  const DeltaIcon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="clay flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-muted-foreground">{label}</span>
        {Icon && (
          <span className={cn("grid h-10 w-10 place-items-center rounded-xl text-foreground", tint)}>
            <Icon className="h-5 w-5" aria-hidden />
          </span>
        )}
      </div>
      {isLoading ? (
        <Skeleton className="h-9 w-32" />
      ) : (
        <p className="font-heading text-3xl font-semibold tabular-nums">{value}</p>
      )}
      <div className="flex min-h-6 items-center gap-2 text-xs">
        {hasChange && !isLoading && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-bold",
              flat ? "bg-muted text-muted-foreground" : good ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive",
            )}
          >
            <DeltaIcon className="h-3.5 w-3.5 rtl-flip" aria-hidden />
            <span className="ltr-nums">
              {up ? "+" : ""}
              {change}
              {changeSuffix}
            </span>
          </span>
        )}
        <span className="text-muted-foreground">{hint || (hasChange ? t("admin.vsPrevious") : "")}</span>
      </div>
    </div>
  );
}

export default StatCard;
