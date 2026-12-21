import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { addToCart, setCartOpen } from "@/store/cart-slice";
import { useToast } from "@/components/ui/use-toast";
import { useT } from "@/i18n";

/**
 * One add-to-cart behaviour for every product card, quick view and product page
 * (previously copy-pasted in five places). Handles stock checks, toasts and
 * opening the cart drawer.
 */
export function useAddToCart() {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const { t } = useT();
  const [pendingId, setPendingId] = useState(null);

  const add = useCallback(
    async (product, quantity = 1, { openCart = true } = {}) => {
      if (!product?._id) return false;
      if (product.totalStock !== undefined && product.totalStock <= 0) {
        toast({ title: t("cart.soldOut"), description: t("cart.soldOutText"), variant: "destructive" });
        return false;
      }
      setPendingId(product._id);
      try {
        await dispatch(addToCart({ product, quantity })).unwrap();
        toast({ title: t("cart.added"), description: product.title });
        if (openCart) dispatch(setCartOpen(true));
        return true;
      } catch (message) {
        toast({ title: t("cart.couldntAdd"), description: String(message), variant: "destructive" });
        return false;
      } finally {
        setPendingId(null);
      }
    },
    [dispatch, toast, t],
  );

  return { addToCart: add, pendingId };
}
