import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

/** Calligraphy mark (cropped, transparent, ~13 KB version of nodum.png) + wordmark. */
function BrandLogo({ to = "/shop/home", className, compact = false }) {
  const { t } = useT();
  return (
    <Link to={to} className={cn("flex items-center gap-2.5", className)} aria-label={`${t("common.store")} — ${t("nav.home")}`}>
      <img src="/nodum-mark.png" alt="" width={334} height={190} className="h-10 w-auto shrink-0 select-none" draggable={false} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-lg font-bold tracking-tight">Nodum</span>
          <span className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-muted-foreground rtl:tracking-[0.3em]">Gallery</span>
        </span>
      )}
    </Link>
  );
}

export default BrandLogo;
