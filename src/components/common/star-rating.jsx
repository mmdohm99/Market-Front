import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

/**
 * Read-only when `onChange` is omitted; interactive (keyboard friendly) otherwise.
 */
function StarRating({ rating = 0, onChange, size = "md", className }) {
  const { t } = useT();
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-7 w-7" : "h-5 w-5";
  const rounded = Math.round(rating);

  if (!onChange) {
    return (
      <div className={cn("flex items-center gap-0.5", className)} aria-label={t("reviews.outOf", { rating: rating.toFixed?.(1) ?? rating })} role="img">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className={cn(iconSize, star <= rounded ? "fill-warning text-warning" : "fill-muted text-muted")} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1.5", className)} role="radiogroup" aria-label={t("reviews.yourRating")}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={star === rounded}
          aria-label={t("reviews.stars", { n: star })}
          onClick={() => onChange(star)}
          className={cn(
            "grid h-11 w-11 place-items-center rounded-xl transition-all",
            star <= rounded ? "bg-warning/15 shadow-clay-sm" : "bg-input shadow-clay-inset hover:bg-warning/10",
          )}
        >
          <Star key={star <= rounded ? "on" : "off"} className={cn(iconSize, star <= rounded ? "animate-icon-pop fill-warning text-warning" : "text-muted-foreground")} />
        </button>
      ))}
    </div>
  );
}

export default StarRating;
