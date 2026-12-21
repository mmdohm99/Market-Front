import { useState } from "react";
import { Eye, EyeOff, Inbox, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import Field from "@/components/common/field";
import EmptyState from "@/components/common/empty-state";
import { ImageUploader } from "./image-uploader";
import { api, getErrorMessage } from "@/api/client";
import { useQuery, invalidateQueries } from "@/hooks/use-query";
import { ensureStorefront } from "@/store/storefront-slice";
import { useDispatch } from "react-redux";
import { useT } from "@/i18n";
import { useConfirm } from "@/components/common/confirm-dialog";

/**
 * Generic admin CRUD screen driven by a config object. It replaces four
 * near-identical 350-line pages (banners, categories, brands, social links)
 * and also powers coupons.
 *
 * config = {   (build it inside the page with t(), so every label is already translated)
 *   endpoint: "/admin/categories",
 *   singular: "category",            // used as "Add <singular>" / "Edit <singular>"
 *   fields: [{ name, label, type: "text"|"textarea"|"number"|"image"|"select"|"date"|"checkbox", required, options, hint, defaultValue }],
 *   columns: [{ label, render: (item) => node, className }],
 * }
 * The backend side is the matching createCrudController/createCrudRouter factory.
 */
function toFormValue(field, value) {
  if (value === undefined || value === null) return field.defaultValue ?? (field.type === "checkbox" ? false : "");
  if (field.type === "date") return value ? String(value).slice(0, 10) : "";
  return value;
}

function EntityForm({ config, item, onClose, onSaved }) {
  const { toast } = useToast();
  const { t } = useT();
  const isNew = !item?._id;
  const [form, setForm] = useState(() =>
    Object.fromEntries(config.fields.map((f) => [f.name, toFormValue(f, item?.[f.name])])),
  );
  const [saving, setSaving] = useState(false);
  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const save = async (event) => {
    event.preventDefault();
    const missing = config.fields.find((f) => f.required && (form[f.name] === "" || form[f.name] === undefined));
    if (missing) {
      toast({ title: t("admin.entity.isRequired", { field: missing.label }), variant: "destructive" });
      return;
    }
    setSaving(true);
    const body = Object.fromEntries(
      config.fields.map((f) => [f.name, f.type === "number" ? (form[f.name] === "" ? 0 : Number(form[f.name])) : f.type === "date" ? form[f.name] || null : form[f.name]]),
    );
    try {
      if (isNew) await api.post(config.endpoint, body);
      else await api.put(`${config.endpoint}/${item._id}`, body);
      toast({ title: t("common.saved") });
      onSaved();
    } catch (error) {
      toast({ title: t("common.couldntSave"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{`${isNew ? t("common.add") : t("common.edit")} ${config.singular}`}</DialogTitle>
          {config.formDescription && <DialogDescription>{config.formDescription}</DialogDescription>}
        </DialogHeader>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          {config.fields.map((field) => {
            const id = `f-${field.name}`;
            const wide = ["textarea", "image"].includes(field.type) || field.wide;
            if (field.type === "checkbox") {
              return (
                <div key={field.name} className="flex items-center gap-3 sm:col-span-2">
                  <Checkbox id={id} checked={Boolean(form[field.name])} onCheckedChange={(v) => set(field.name, v === true)} />
                  <Label htmlFor={id} className="cursor-pointer">{field.label}</Label>
                </div>
              );
            }
            return (
              <Field key={field.name} id={id} label={field.label} required={field.required} hint={field.hint} className={wide ? "sm:col-span-2" : ""}>
                {field.type === "textarea" ? (
                  <Textarea id={id} value={form[field.name]} onChange={(e) => set(field.name, e.target.value)} />
                ) : field.type === "image" ? (
                  <ImageUploader value={form[field.name]} onChange={(url) => set(field.name, url)} aspect={field.aspect} />
                ) : field.type === "select" ? (
                  <Select value={form[field.name]} onValueChange={(v) => set(field.name, v)}>
                    <SelectTrigger id={id}><SelectValue placeholder={t("admin.entity.choose")} /></SelectTrigger>
                    <SelectContent>{field.options.map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}</SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={id}
                    type={field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "url" ? "url" : "text"}
                    step={field.type === "number" ? "any" : undefined}
                    min={field.type === "number" ? 0 : undefined}
                    placeholder={field.placeholder}
                    value={form[field.name]}
                    onChange={(e) => set(field.name, field.transform ? field.transform(e.target.value) : e.target.value)}
                  />
                )}
              </Field>
            );
          })}
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
            <Button type="submit" loading={saving}>{t("common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EntityManager({ config }) {
  const { toast } = useToast();
  const { t } = useT();
  const addLabel = `${t("common.add")} ${config.singular}`;
  const confirm = useConfirm();
  const dispatch = useDispatch();
  const { data, isLoading, refetch } = useQuery(config.endpoint, { staleTime: 0 });
  const items = data?.data || [];
  const [editing, setEditing] = useState(null);

  const afterChange = () => {
    refetch();
    invalidateQueries(config.endpoint);
    dispatch(ensureStorefront(true));
  };

  const toggle = async (item) => {
    const enabling = !item.isActive;
    const ok = await confirm({
      title: t(enabling ? "admin.entity.enableTitle" : "admin.entity.disableTitle", { item: config.singular }),
      description: t(enabling ? "admin.entity.enableText" : "admin.entity.disableText"),
      confirmLabel: t(enabling ? "admin.entity.enable" : "admin.entity.disable"),
      tone: enabling ? "default" : "warning",
    });
    if (!ok) return;
    try {
      // Send the wanted state so a double click can't flip it back.
      await api.patch(`${config.endpoint}/${item._id}/toggle`, { isActive: !item.isActive });
      toast({ title: item.isActive ? t("admin.entity.disabled") : t("admin.entity.enabled") });
      afterChange();
    } catch (error) {
      toast({ title: t("common.couldntUpdate"), description: getErrorMessage(error), variant: "destructive" });
    }
  };


  return (
    <div className="clay p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold">{config.title}</h2>
          {config.description && <p className="text-sm text-muted-foreground">{config.description}</p>}
        </div>
        <Button onClick={() => setEditing({})}><Plus /> {addLabel}</Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : items.length === 0 ? (
        <EmptyState icon={Inbox} title={config.emptyTitle || t("admin.entity.none")} action={<Button onClick={() => setEditing({})}><Plus /> {addLabel}</Button>} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {config.columns.map((c) => <TableHead key={c.label} className={c.className}>{c.label}</TableHead>)}
              <TableHead>{t("admin.entity.status")}</TableHead>
              <TableHead className="text-end">{t("admin.entity.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item._id}>
                {config.columns.map((c) => <TableCell key={c.label} className={c.className}>{c.render(item)}</TableCell>)}
                <TableCell>
                  {item.isActive ? <Badge variant="success"><Eye className="h-3 w-3" /> {config.statusLabels?.[0] || t("admin.entity.visible")}</Badge> : <Badge variant="muted"><EyeOff className="h-3 w-3" /> {config.statusLabels?.[1] || t("admin.entity.hidden")}</Badge>}
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-1">
                    <Button size="icon-sm" variant="ghost" aria-label={item.isActive ? t("admin.entity.hide") : t("admin.entity.show")} title={item.isActive ? t("admin.entity.hide") : t("admin.entity.show")} onClick={() => toggle(item)}>
                      {item.isActive ? <EyeOff /> : <Eye />}
                    </Button>
                    <Button size="icon-sm" variant="ghost" aria-label={t("common.edit")} onClick={() => setEditing(item)}><Pencil /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {editing && (
        <EntityForm
          config={config}
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            afterChange();
          }}
        />
      )}
    </div>
  );
}

export default EntityManager;
