import { Link, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { CheckCircle2, Package, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, shortId } from "@/lib/format";
import { useT } from "@/i18n";

function OrderSuccessPage() {
  const { orderId } = useParams();
  const { state } = useLocation();
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const { t } = useT();

  return (
    <div className="container-page grid min-h-[70vh] place-items-center py-12">
      <div className="clay w-full max-w-lg space-y-6 p-8 text-center sm:p-10">
        <div className="mx-auto grid h-24 w-24 animate-pop-in place-items-center rounded-[2rem] bg-success/15 text-success shadow-clay">
          <CheckCircle2 className="h-12 w-12" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold">{t("success.thanks")}</h1>
          <p className="text-muted-foreground">{t("success.placed")}</p>
        </div>
        <div className="clay-inset grid grid-cols-2 gap-4 p-5 text-start text-sm">
          <div>
            <p className="text-muted-foreground">{t("success.orderNumber")}</p>
            <p className="ltr-nums font-bold">{shortId(orderId)}</p>
          </div>
          {state?.total !== undefined && (
            <div>
              <p className="text-muted-foreground">{t("success.totalCod")}</p>
              <p className="font-bold">{formatPrice(state.total)}</p>
            </div>
          )}
        </div>
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <PhoneCall className="h-4 w-4 text-primary" /> {t("success.call")}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {isAuthenticated && (
            <Button asChild variant="outline">
              <Link to="/shop/account"><Package /> {t("success.track")}</Link>
            </Button>
          )}
          <Button asChild className={isAuthenticated ? "" : "sm:col-span-2"}>
            <Link to="/shop/listing">{t("success.keepShopping")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccessPage;
