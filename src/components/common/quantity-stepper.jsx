import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

function QuantityStepper({ value, onChange, min = 1, max = 99, disabled, size = "md", className }) {
  const { t } = useT();
  const btn = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <div className={cn("inline-flex items-center gap-1 rounded-2xl bg-input p-1 shadow-clay-inset", className)}>
      <button
        type="button"
        aria-label={t("cart.decrease")}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
        className={cn(btn, "grid place-items-center rounded-xl bg-card shadow-clay-sm transition active:shadow-clay-pressed disabled:opacity-40")}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className={cn("min-w-8 text-center font-semibold tabular-nums", size === "sm" ? "text-sm" : "")} aria-live="polite" key={value}>
        <span className="inline-block animate-pop-in">{value}</span>
      </span>
      <button
        type="button"
        aria-label={t("cart.increase")}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className={cn(btn, "grid place-items-center rounded-xl bg-card shadow-clay-sm transition active:shadow-clay-pressed disabled:opacity-40")}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default QuantityStepper;
