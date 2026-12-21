import StatusBadge from "@/components/common/status-badge";
import SmartImage from "@/components/common/smart-image";
import { formatDateTime, formatPrice, shortId } from "@/lib/format";
import { governorateLabel } from "@/lib/constants";
import { useT } from "@/i18n";

/** Read-only order summary shared by the shopper account and the admin drawer. */
function OrderDetail({ order, children }) {
  const { t, lang } = useT();
  if (!order) return null;
  const a = order.addressInfo || {};
  return (
    <div className="space-y-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-xl font-semibold">{t("order.title", { id: shortId(order._id) })}</p>
          <p className="text-muted-foreground">{formatDateTime(order.orderDate)}</p>
        </div>
        <StatusBadge status={order.orderStatus} />
      </div>

      <ul className="space-y-3">
        {(order.cartItems || []).map((item, i) => (
          <li key={`${item.productId}-${i}`} className="flex items-center gap-3 rounded-2xl bg-background/60 p-2.5 shadow-clay-inset">
            <SmartImage src={item.image} alt="" width={120} className="h-14 w-14 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.title}</p>
              <p className="text-xs text-muted-foreground">
                <span className="ltr-nums">{item.quantity} ×</span> {formatPrice(item.price)}
              </p>
            </div>
            <span className="font-semibold tabular-nums">{formatPrice(Number(item.price) * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <dl className="space-y-1.5 rounded-2xl bg-muted/60 p-4">
        {order.subtotal !== undefined && (
          <div className="flex justify-between"><dt className="text-muted-foreground">{t("order.subtotal")}</dt><dd>{formatPrice(order.subtotal)}</dd></div>
        )}
        {order.discount > 0 && (
          <div className="flex justify-between text-success"><dt>{t("order.discount")} {order.couponCode && <span className="ltr-nums">({order.couponCode})</span>}</dt><dd><span className="ltr-nums">−</span>{formatPrice(order.discount)}</dd></div>
        )}
        <div className="flex justify-between text-base font-bold"><dt>{t("order.total")}</dt><dd>{formatPrice(order.totalAmount)}</dd></div>
        <div className="flex justify-between text-xs text-muted-foreground"><dt>{t("order.payment")}</dt><dd>{!order.paymentMethod || /cash/i.test(order.paymentMethod) ? t("order.cod") : order.paymentMethod}</dd></div>
      </dl>

      <div className="rounded-2xl bg-muted/60 p-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">{t("order.deliverTo")}</p>
        <p className="font-semibold">{a.name}</p>
        <p dir="auto">{[a.address, a.apartment].filter(Boolean).join(", ")}</p>
        <p>{[governorateLabel(a.city, lang), a.country].filter(Boolean).join("، ")}</p>
        <p className="ltr-nums mt-1 text-start">{[a.phone, a.secondaryPhone].filter(Boolean).join(" · ")}</p>
        {a.email && <p className="text-muted-foreground">{a.email}</p>}
        {a.notes && <p className="mt-2 rounded-xl bg-card p-2.5 text-xs" dir="auto">📝 {a.notes}</p>}
      </div>

      {children}
    </div>
  );
}

export default OrderDetail;
