import { memo } from "react";
import { Link } from "react-router-dom";
import { Plus, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import SmartImage from "@/components/common/smart-image";
import Reveal from "@/components/common/reveal";
import Price from "@/components/common/price";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { discountPercent } from "@/lib/format";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

function ProductCard({ product, priority = false }) {
  const { t } = useT();
  const { addToCart, pendingId } = useAddToCart();
  const soldOut = product.totalStock <= 0;
  const lowStock = !soldOut && product.totalStock <= LOW_STOCK_THRESHOLD;
  const off = discountPercent(product);

  return (
    <article className="group clay-sm clay-interactive relative flex flex-col overflow-hidden p-2.5">
      <Link to={`/shop/product/${product._id}`} className="relative block overflow-hidden rounded-[1.2rem]" aria-label={product.title}>
        <SmartImage
          src={product.image}
          alt={product.title}
          width={480}
          priority={priority}
          className="aspect-[4/5]"
          imgClassName={cn("transition-transform duration-700 group-hover:scale-105", soldOut && "grayscale")}
        />
        <div className="absolute start-2 top-2 flex flex-col items-start gap-1.5">
          {off > 0 && <Badge variant="sale" className="ltr-nums">-{off}%</Badge>}
          {soldOut && <Badge variant="muted" className="bg-card/90">{t("product.soldOut")}</Badge>}
          {lowStock && <Badge className="bg-card/90 text-warning">{t("product.onlyLeft", { count: product.totalStock })}</Badge>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 px-1.5 pb-1 pt-3">
        {product.category?.name && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{product.category.name}</span>
        )}
        <Link to={`/shop/product/${product._id}`} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary">
          {product.title}
        </Link>
        {product.reviewCount > 0 && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" /> {product.averageReview?.toFixed(1)} ({product.reviewCount})
          </span>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <Price price={product.price} salePrice={product.salePrice} />
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={soldOut || pendingId === product._id}
            aria-label={soldOut ? t("product.soldOut") : t("cart.addItem", { title: product.title })}
            className="btn-glossy grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary bg-brand-button text-primary-foreground shadow-clay-primary transition-[transform,box-shadow] duration-500 [transition-timing-function:var(--ease-elegant)] enabled:hover:-translate-y-px enabled:hover:rotate-90 active:scale-95 active:duration-150 active:shadow-clay-pressed disabled:bg-none disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
          >
            <Plus className={cn("h-5 w-5", pendingId === product._id && "animate-spin")} />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="clay-sm p-2.5">
      <Skeleton className="aspect-[4/5] rounded-[1.2rem]" />
      <div className="space-y-2 px-1.5 pb-1 pt-3">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-5 w-1/2" />
      </div>
    </div>
  );
}

export function ProductGrid({ products, isLoading, skeletonCount = 8, className }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4", className)}>
      {isLoading
        ? Array.from({ length: skeletonCount }, (_, i) => <ProductCardSkeleton key={i} />)
        : products.map((product, i) => (
            // Rises in as it scrolls into view; cards in the same row ripple in left→right.
            <Reveal key={product._id} delay={(i % 4) * 80}>
              <ProductCard product={product} priority={i < 4} />
            </Reveal>
          ))}
    </div>
  );
}

export default memo(ProductCard);
