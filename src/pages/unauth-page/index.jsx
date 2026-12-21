import { Link } from "react-router-dom";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/common/empty-state";
import { useT } from "@/i18n";

function UnauthPage() {
  const { t } = useT();
  return (
    <div className="grid min-h-screen animate-page-in place-items-center p-6">
      <div className="clay w-full max-w-lg">
        <EmptyState
          icon={ShieldX}
          tone="red"
          title={t("pages.noAccess")}
          description={t("pages.adminsOnly")}
          action={<Button asChild><Link to="/shop/home">{t("pages.goToShop")}</Link></Button>}
        />
      </div>
    </div>
  );
}

export default UnauthPage;
