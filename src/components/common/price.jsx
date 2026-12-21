import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

function Price({ price, salePrice, size = "md", className }) {
  const onSale = Number(salePrice) > 0 && Number(salePrice) < Number(price);
  const main = size === "lg" ? "text-3xl" : size === "sm" ? "text-sm" : "text-base";
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      <span className={cn("font-bold tabular-nums", main, onSale && "text-sale")}>{formatPrice(onSale ? salePrice : price)}</span>
      {onSale && <span className="text-xs text-muted-foreground line-through tabular-nums">{formatPrice(price)}</span>}
    </div>
  );
}

export default Price;
