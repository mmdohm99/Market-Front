import { useSlidingIndicator, indicatorClass } from "@/hooks/use-sliding-indicator";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/**
 * Segmented control (date ranges, rating filter): one row above everything it scopes.
 * `options` = [{ id, label }]. A clay pill glides to the selected option.
 */
function RangeTabs({ value, onChange, options, label }) {
  const { t, lang } = useT();
  const { containerRef, style } = useSlidingIndicator([value, lang, options.length]);
  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label={label || t("admin.dateRange")}
      className="no-scrollbar relative inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-input p-1.5 shadow-clay-inset"
    >
      <span aria-hidden className={cn(indicatorClass, "rounded-xl bg-card shadow-clay-sm")} style={style} />
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            "relative z-10 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-300",
            value === option.id ? "text-primary" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default RangeTabs;
