import { CheckCircle2, Clock, PackageCheck, Truck, XCircle, Loader } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getOrderStatus } from "@/lib/constants";
import { useT } from "@/i18n";

const ICONS = { pending: Clock, confirmed: PackageCheck, inProcess: Loader, inShipping: Truck, delivered: CheckCircle2, rejected: XCircle };

/** Order status with icon + label, so state is never shown by color alone. */
function StatusBadge({ status, className }) {
  const { t } = useT();
  const meta = getOrderStatus(status);
  const Icon = ICONS[meta.id] || Clock;
  return (
    <Badge variant={meta.tone} className={className}>
      <Icon className="h-3 w-3" aria-hidden />
      {t(`status.${meta.id}`)}
    </Badge>
  );
}

export default StatusBadge;
