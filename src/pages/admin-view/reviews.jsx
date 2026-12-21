import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquareText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import PageHeader from "@/components/admin/page-header";
import RangeTabs from "@/components/admin/range-tabs";
import StarRating from "@/components/common/star-rating";
import Pagination from "@/components/common/pagination";
import EmptyState from "@/components/common/empty-state";
import SmartImage from "@/components/common/smart-image";
import { api, getErrorMessage } from "@/api/client";
import { useQuery, invalidateQueries } from "@/hooks/use-query";
import { formatDate } from "@/lib/format";
import { useT } from "@/i18n";
import { useConfirm } from "@/components/common/confirm-dialog";

function AdminReviews() {
  const { toast } = useToast();
  const { t } = useT();
  const r = (key) => t(`admin.reviews.${key}`);
  const confirm = useConfirm();
  const ratings = [{ id: "", label: r("all") }, ...[5, 4, 3, 2, 1].map((n) => ({ id: String(n), label: `${n}★` }))];
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const { data, isLoading, refetch } = useQuery("/admin/reviews", { params: { page, limit: 20, rating: rating || undefined }, staleTime: 0 });
  const reviews = data?.data || [];

  const remove = async (review) => {
    const ok = await confirm({ title: r("deleteTitle"), description: r("deleteConfirm"), confirmLabel: t("common.delete"), tone: "danger" });
    if (!ok) return;
    try {
      await api.delete(`/admin/reviews/${review._id}`);
      toast({ title: r("deleted") });
      invalidateQueries(`/shop/review/${review.productId}`);
      refetch();
    } catch (error) {
      toast({ title: t("common.couldntDelete"), description: getErrorMessage(error), variant: "destructive" });
    }
  };

  return (
    <div>
      <PageHeader
        title={r("title")}
        description={r("subtitle")}
        actions={<RangeTabs label={t("reviews.yourRating")} value={rating} onChange={(v) => { setRating(v); setPage(1); }} options={ratings} />}
      />
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40" />)}</div>
      ) : reviews.length === 0 ? (
        <div className="clay"><EmptyState icon={MessageSquareText} title={r("none")} /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article key={review._id} className="clay-sm flex flex-col gap-3 p-5">
              <div className="flex items-start gap-3">
                <SmartImage src={review.product?.image} alt="" width={96} className="h-12 w-12 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <Link to={`/shop/product/${review.productId}`} target="_blank" className="line-clamp-1 font-semibold hover:text-primary">
                    {review.product?.title || r("deletedProduct")}
                  </Link>
                  <p className="text-xs text-muted-foreground">{review.userName} · {formatDate(review.createdAt)}</p>
                </div>
                <Button size="icon-sm" variant="ghost" className="text-destructive" aria-label={r("delete")} onClick={() => remove(review)}><Trash2 /></Button>
              </div>
              <StarRating rating={review.reviewValue} size="sm" />
              <p className="text-sm text-muted-foreground" dir="auto">{review.reviewMessage}</p>
            </article>
          ))}
        </div>
      )}
      <Pagination className="mt-5" pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
}

export default AdminReviews;
