import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { MessageCircleHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import StarRating from "@/components/common/star-rating";
import EmptyState from "@/components/common/empty-state";
import { api, getErrorMessage } from "@/api/client";
import { useQuery, invalidateQueries } from "@/hooks/use-query";
import { formatDate } from "@/lib/format";
import { useT } from "@/i18n";

function ProductReviews({ productId, average = 0, count = 0, onReviewAdded }) {
  const { t } = useT();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { toast } = useToast();
  const { data, refetch } = useQuery(`/shop/review/${productId}`);
  const reviews = data?.data || [];
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/shop/review/add", { productId, reviewValue: rating, reviewMessage: message });
      toast({ title: t("reviews.thanks") });
      setRating(0);
      setMessage("");
      invalidateQueries(`/shop/products/get/${productId}`);
      refetch();
      onReviewAdded?.();
    } catch (error) {
      toast({ title: t("reviews.couldntPost"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-20 grid gap-8 lg:grid-cols-[320px_1fr]" aria-labelledby="reviews-title">
      <div className="clay h-fit space-y-5 p-6">
        <h2 id="reviews-title" className="text-2xl font-semibold">{t("reviews.title")}</h2>
        <div className="flex items-center gap-4">
          <span className="font-heading text-5xl font-semibold">{Number(average || 0).toFixed(1)}</span>
          <div>
            <StarRating rating={average} />
            <p className="mt-1 text-sm text-muted-foreground">{t("reviews.count", { count })}</p>
          </div>
        </div>

        {isAuthenticated ? (
          <form onSubmit={submit} className="space-y-3 border-t border-border/60 pt-5">
            <p className="text-sm font-semibold">{t("reviews.share")}</p>
            <StarRating rating={rating} onChange={setRating} />
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("reviews.placeholder")} maxLength={1000} />
            <Button type="submit" className="w-full" loading={submitting} disabled={!rating || !message.trim()}>
              {t("reviews.post")}
            </Button>
            <p className="text-xs text-muted-foreground">{t("reviews.buyersOnly")}</p>
          </form>
        ) : (
          <Button asChild variant="outline" className="w-full">
            <Link to="/auth/login" state={{ from: `/shop/product/${productId}` }}>{t("reviews.signIn")}</Link>
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="clay">
            <EmptyState icon={MessageCircleHeart} title={t("reviews.none")} description={t("reviews.noneText")} />
          </div>
        ) : (
          reviews.map((review, i) => (
            <article key={review._id} className="clay-sm animate-fade-in-up space-y-2 p-5" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary font-bold uppercase text-secondary-foreground">
                  {review.userName?.[0] || "?"}
                </span>
                <div className="flex-1">
                  <p className="font-semibold">{review.userName}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                </div>
                <StarRating rating={review.reviewValue} size="sm" />
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground" dir="auto">{review.reviewMessage}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default ProductReviews;
