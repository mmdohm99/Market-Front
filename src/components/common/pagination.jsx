import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

function Pagination({ pagination, onPageChange, className = "" }) {
  const { t } = useT();
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, total } = pagination;
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <p className="text-sm text-muted-foreground">
        {t("common.page", { page, totalPages, total })}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label={t("common.prevPage")}>
          <ChevronLeft className="rtl-flip" />
        </Button>
        <Button variant="outline" size="icon-sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} aria-label={t("common.nextPage")}>
          <ChevronRight className="rtl-flip" />
        </Button>
      </div>
    </div>
  );
}

export default Pagination;
