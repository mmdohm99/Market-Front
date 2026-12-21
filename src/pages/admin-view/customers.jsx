import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PageHeader from "@/components/admin/page-header";
import Pagination from "@/components/common/pagination";
import EmptyState from "@/components/common/empty-state";
import { useQuery } from "@/hooks/use-query";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDate, formatPrice } from "@/lib/format";
import { useT } from "@/i18n";

function AdminCustomers() {
  const { t } = useT();
  const c = (key, vars) => t(`admin.customers.${key}`, vars);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const term = useDebounce(search.trim(), 350);
  useEffect(() => setPage(1), [term]);

  const { data, isLoading, isFetching } = useQuery("/admin/customers", { params: { page, limit: 20, search: term || undefined } });
  const customers = data?.data || [];

  return (
    <div>
      <PageHeader title={c("title")} description={data?.pagination ? c("count", { count: data.pagination.total }) : c("subtitle")} />
      <div className="clay p-4 sm:p-5">
        <div className="relative mb-4 md:w-96">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={c("searchPh")} className="ps-11" aria-label={c("searchPh")} />
        </div>

        {isLoading ? (
          <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : customers.length === 0 ? (
          <EmptyState icon={Users} title={c("none")} />
        ) : (
          <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{c("customer")}</TableHead>
                  <TableHead className="hidden md:table-cell">{c("joined")}</TableHead>
                  <TableHead>{c("orders")}</TableHead>
                  <TableHead className="text-end">{c("spent")}</TableHead>
                  <TableHead className="hidden lg:table-cell">{c("lastOrder")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary font-bold uppercase text-secondary-foreground">{customer.userName?.[0]}</span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 font-medium">
                            {customer.userName}
                            {customer.orders >= 3 && <Badge variant="secondary">{c("loyal")}</Badge>}
                          </p>
                          <p className="truncate text-xs text-muted-foreground" dir="ltr">{customer.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(customer.createdAt)}</TableCell>
                    <TableCell className="tabular-nums">{customer.orders}</TableCell>
                    <TableCell className="text-end font-semibold tabular-nums">{formatPrice(customer.spent)}</TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">{customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        <Pagination className="mt-4" pagination={data?.pagination} onPageChange={setPage} />
      </div>
    </div>
  );
}

export default AdminCustomers;
