import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag, Trash2, Truck } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import EmptyState from "@/components/common/empty-state";
import QuantityStepper from "@/components/common/quantity-stepper";
import SmartImage from "@/components/common/smart-image";
import Price from "@/components/common/price";
import { formatPrice } from "@/lib/format";
import {
  removeFromCart,
  selectCartCount,
  selectCartItems,
  selectCartSubtotal,
  setCartOpen,
  updateCartQuantity,
} from "@/store/cart-slice";
import { useT } from "@/i18n";

function CartLine({ item }) {
  const { t } = useT();
  const dispatch = useDispatch();
  const { toast } = useToast();
  const max = item.totalStock > 0 ? Math.min(item.totalStock, 50) : 50;

  const change = (quantity) =>
    dispatch(updateCartQuantity({ productId: item.productId, quantity }))
      .unwrap()
      .catch((message) => toast({ title: t("common.couldntUpdate"), description: message, variant: "destructive" }));

  return (
    <li className="flex gap-3 rounded-2xl bg-background/60 p-3 shadow-clay-inset">
      <Link to={`/shop/product/${item.productId}`} onClick={() => dispatch(setCartOpen(false))}>
        <SmartImage src={item.image} alt={item.title} width={160} className="h-20 w-20 shrink-0 rounded-xl" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-2 text-sm font-semibold">{item.title}</p>
          <button
            type="button"
            aria-label={t("cart.remove", { title: item.title })}
            onClick={() => dispatch(removeFromCart(item.productId))}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center justify-between gap-2">
          <QuantityStepper size="sm" value={item.quantity} max={max} onChange={change} />
          <Price price={item.price * item.quantity} salePrice={item.salePrice > 0 ? item.salePrice * item.quantity : 0} size="sm" />
        </div>
      </div>
    </li>
  );
}

function CartDrawer() {
  const { t, isRTL } = useT();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector((state) => state.cart.isOpen);
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const subtotal = useSelector(selectCartSubtotal);
  const close = () => dispatch(setCartOpen(false));

  return (
    <Sheet open={isOpen} onOpenChange={(open) => dispatch(setCartOpen(open))}>
      <SheetContent side={isRTL ? "left" : "right"} className="gap-5">
        <SheetHeader>
          <SheetTitle>{t("cart.title")}</SheetTitle>
          <SheetDescription>{count ? (count === 1 ? t("cart.item") : t("cart.items", { count })) : t("cart.nothing")}</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={t("cart.empty")}
            description={t("cart.emptyText")}
            action={
              <Button asChild onClick={close}>
                <Link to="/shop/listing">{t("cart.startShopping")}</Link>
              </Button>
            }
          />
        ) : (
          <>
            <ul className="-mx-1 flex-1 space-y-3 overflow-y-auto px-1 py-1">
              {items.map((item, i) => (
                <div key={item.productId} className="animate-fade-in-up" style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}>
                  <CartLine item={item} />
                </div>
              ))}
            </ul>
            <SheetFooter className="gap-3">
              <div className="flex items-center gap-2 rounded-2xl bg-tint-mint/70 px-4 py-3 text-xs font-medium">
                <Truck className="h-4 w-4 text-success" /> {t("cart.cod")}
              </div>
              <div className="flex items-center justify-between text-base">
                <span className="text-muted-foreground">{t("cart.subtotal")}</span>
                <span className="text-xl font-bold tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  close();
                  navigate("/shop/checkout");
                }}
              >
                {t("cart.checkout")}
              </Button>
              <Button variant="ghost" onClick={close}>
                {t("cart.continue")}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default CartDrawer;
