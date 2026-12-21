import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

/** Lightweight wordmark (replaces the 450 KB PNG logo). */
function BrandLogo({ to = "/shop/home", className, compact = false }) {
  const { t } = useT();
  return (
    <Link to={to} className={cn("flex items-center gap-2.5", className)} aria-label={`${t("common.store")} — ${t("nav.home")}`}>
      <span className="grid h-10 w-10 place-items-center rounded-[0.9rem] bg-primary bg-brand-button font-heading text-xl font-bold text-primary-foreground shadow-clay-primary">
        N
      </span>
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
