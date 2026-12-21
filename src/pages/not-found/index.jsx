import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/common/empty-state";
import { useT } from "@/i18n";

function NotFound() {
  const { t } = useT();
  return (
    <div className="grid min-h-screen animate-page-in place-items-center p-6">
      <div className="clay w-full max-w-lg">
        <EmptyState
          icon={Compass}
          title={t("pages.notFoundTitle")}
          description={t("pages.notFoundText")}
          action={<Button asChild><Link to="/shop/home">{t("pages.backToShop")}</Link></Button>}
        />
      </div>
    </div>
  );
}

export default NotFound;
