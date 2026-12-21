import { useEffect, useMemo, useRef } from "react";
import SmartImage from "@/components/common/smart-image";
import Price from "@/components/common/price";
import { useQuery } from "@/hooks/use-query";
import { cn } from "@/lib/utils";

const COLUMNS = 3;
const MIN_PER_COLUMN = 5; // enough cards that a column is taller than the panel before it loops

const MAX_RETRIES = 8;
const RETRY_DELAY = 5000; // the API host sleeps when idle and can take ~30–60s to wake up

// Shown while products load: soft pastel "frames" with a slow shimmer (no icons).
const PLACEHOLDER_TINTS = [
  "from-tint-pink to-tint-peach",
  "from-tint-lilac to-tint-pink",
  "from-tint-peach to-tint-mint",
  "from-tint-sky to-tint-lilac",
  "from-tint-mint to-tint-sky",
  "from-tint-pink to-tint-lilac",
];

function ProductTile({ product }) {
  return (
    <div className="rounded-[1.6rem] bg-card/95 p-2 shadow-clay">
      <SmartImage src={product.image} alt="" width={320} className="aspect-[4/5] rounded-[1.2rem]" />
      <div className="px-1.5 pb-1 pt-2.5">
        <p className="truncate text-sm font-semibold">{product.title}</p>
        <Price price={product.price} salePrice={product.salePrice} size="sm" className="text-primary" />
      </div>
    </div>
  );
}

function PlaceholderTile({ tint, delay }) {
  return (
    <div className="rounded-[1.6rem] bg-card/95 p-2 shadow-clay">
      <div className={cn("relative aspect-[4/5] overflow-hidden rounded-[1.2rem] bg-gradient-to-br", tint)}>
        <div className="absolute -end-6 -top-6 h-24 w-24 rounded-full bg-card/50 blur-2xl" />
        <div className="absolute -bottom-8 -start-4 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
        <div
          className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-card/45 to-transparent bg-[length:200%_100%]"
          style={{ animationDuration: "2.8s", animationDelay: delay }}
        />
      </div>
      <div className="space-y-1.5 px-1.5 pb-2 pt-3">
        <div className="h-2.5 w-3/4 rounded-full bg-muted" />
        <div className="h-2.5 w-1/3 rounded-full bg-primary/20" />
      </div>
    </div>
  );
}

/**
 * Login / register side panel: the store's real products drifting past in
 * three tilted columns (alternating up / down), like a slowly moving gallery wall.
 * Purely decorative: hidden from screen readers and not focusable.
 */
function AuthShowcase() {
  const { data, error, refetch } = useQuery("/shop/products/get", { params: { limit: 18, sortBy: "bestselling" }, staleTime: 5 * 60_000 });
  const products = useMemo(() => (data?.data || []).filter((p) => p.image), [data]);

  // If the API is still waking up the first request times out: keep retrying quietly.
  const retries = useRef(0);
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;
  useEffect(() => {
    if (!error || retries.current >= MAX_RETRIES) return undefined;
    const timer = setTimeout(() => {
      retries.current += 1;
      refetchRef.current();
    }, RETRY_DELAY);
    return () => clearTimeout(timer);
  }, [error]);

  const columns = useMemo(() => {
    const source = products.length
      ? products.map((product) => ({ key: product._id, node: <ProductTile product={product} /> }))
      : Array.from({ length: 9 }, (_, i) => ({
          key: `ph-${i}`,
          node: <PlaceholderTile tint={PLACEHOLDER_TINTS[i % PLACEHOLDER_TINTS.length]} delay={`${(i % 4) * 0.4}s`} />,
        }));

    return Array.from({ length: COLUMNS }, (_, c) => {
      // Deal items round-robin, offset per column so neighbours don't line up.
      let col = source.filter((_, i) => i % COLUMNS === c);
      if (col.length === 0) col = source.slice(c % source.length).concat(source.slice(0, c % source.length));
      while (col.length < MIN_PER_COLUMN) col = col.concat(col);
      return col;
    });
  }, [products]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none overflow-hidden">
      <div
        key={products.length ? "products" : "placeholders"}
        className="absolute -inset-x-16 -inset-y-24 grid animate-fade-in grid-cols-3 gap-5 [animation-duration:900ms] [transform:rotate(-8deg)_scale(1.05)]"
      >
        {columns.map((col, c) => (
          <div key={c} className={cn("overflow-hidden", c === 1 && "-mt-24")}>
            {/* The list is rendered twice and shifted by half its height → a seamless loop
                (spacing is padding, not gap, so both halves are exactly equal) */}
            <div
              className={cn("flex flex-col", c % 2 === 0 ? "animate-marquee-up" : "animate-marquee-down")}
              style={{ animationDuration: `${55 + c * 12}s` }}
            >
              {[0, 1].map((copy) =>
                col.map((item, i) => (
                  <div key={`${copy}-${item.key}-${i}`} className="pb-5">{item.node}</div>
                )),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AuthShowcase;
