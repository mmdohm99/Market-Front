import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { ArrowDown, ArrowUp, Megaphone, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import PageHeader from "@/components/admin/page-header";
import EntityManager from "@/components/admin/entity-manager";
import { ImageUploader } from "@/components/admin/image-uploader";
import SmartImage from "@/components/common/smart-image";
import { getSocialIcon, socialPlatforms } from "@/components/common/social-icons";
import { api, getErrorMessage } from "@/api/client";
import { useQuery } from "@/hooks/use-query";
import { ensureStorefront } from "@/store/storefront-slice";
import { useT } from "@/i18n";
import { useConfirm } from "@/components/common/confirm-dialog";

const sf = (t, key) => t(`admin.storefront.${key}`);

function AnnouncementCard() {
  const { toast } = useToast();
  const { t } = useT();
  const dispatch = useDispatch();
  const { data, isLoading } = useQuery("/admin/announcement", { staleTime: 0 });
  const [text, setText] = useState("");
  const [isEnabled, setIsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.data) {
      setText(data.data.text || "");
      setIsEnabled(data.data.isEnabled !== false);
    }
  }, [data]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.put("/admin/announcement", { text, isEnabled });
      toast({ title: sf(t, "announcementSaved") });
      dispatch(ensureStorefront(true));
    } catch (error) {
      toast({ title: t("common.couldntSave"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="clay p-5 sm:p-6">
      <h2 className="flex items-center gap-2 font-heading text-xl font-semibold"><Megaphone className="h-5 w-5 text-primary" /> {sf(t, "announcement")}</h2>
      <p className="mb-4 text-sm text-muted-foreground">{sf(t, "announcementText")}</p>
      {isLoading ? (
        <Skeleton className="h-28" />
      ) : (
        <form onSubmit={save} className="space-y-4">
          <Input dir="auto" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder={sf(t, "announcementPh")} aria-label={sf(t, "announcement")} />
          {text && isEnabled && (
            <div className="rounded-2xl bg-primary bg-brand-button px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground" dir="auto">{text}</div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Checkbox id="ann-enabled" checked={isEnabled} onCheckedChange={(v) => setIsEnabled(v === true)} />
              <Label htmlFor="ann-enabled" className="cursor-pointer">{sf(t, "showAnnouncement")}</Label>
            </div>
            <Button type="submit" loading={saving}>{t("common.save")}</Button>
          </div>
        </form>
      )}
    </section>
  );
}

function HeroImagesCard() {
  const { toast } = useToast();
  const { t } = useT();
  const dispatch = useDispatch();
  const { data, isLoading, refetch } = useQuery("/admin/features", { staleTime: 0 });
  const images = data?.data || [];
  const [newImage, setNewImage] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (request, message) => {
    setBusy(true);
    try {
      await request();
      if (message) toast({ title: message });
      await refetch();
      dispatch(ensureStorefront(true));
    } catch (error) {
      toast({ title: t("common.somethingWrong"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const add = (url) => {
    setNewImage(url);
    if (url) run(() => api.post("/admin/features", { image: url }), sf(t, "imageAdded")).then(() => setNewImage(""));
  };

  const confirm = useConfirm();
  const removeImage = async (img) => {
    const ok = await confirm({ title: sf(t, "removeConfirm"), confirmLabel: t("common.delete"), tone: "danger" });
    if (ok) run(() => api.delete(`/admin/features/${img._id}`), sf(t, "imageRemoved"));
  };

  const move = (index, delta) => {
    const ids = images.map((img) => img._id);
    const [moved] = ids.splice(index, 1);
    ids.splice(index + delta, 0, moved);
    run(() => api.put("/admin/features/reorder", { ids }));
  };

  return (
    <section className="clay p-5 sm:p-6">
      <h2 className="font-heading text-xl font-semibold">{sf(t, "hero")}</h2>
      <p className="mb-4 text-sm text-muted-foreground">{sf(t, "heroText")}</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {isLoading && [1, 2].map((i) => <Skeleton key={i} className="aspect-[4/5]" />)}
        {images.map((img, i) => (
          <div key={img._id} className="group relative overflow-hidden rounded-2xl shadow-clay-sm">
            <SmartImage src={img.image} alt="" width={400} className="aspect-[4/5]" />
            <span className="absolute start-2 top-2 rounded-full bg-card/90 px-2 py-0.5 text-xs font-bold">{i + 1}</span>
            <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1">
              <Button size="icon-sm" variant="outline" disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label={sf(t, "earlier")}><ArrowUp /></Button>
              <Button size="icon-sm" variant="outline" disabled={busy || i === images.length - 1} onClick={() => move(i, 1)} aria-label={sf(t, "later")}><ArrowDown /></Button>
              <Button size="icon-sm" variant="destructive" disabled={busy} onClick={() => removeImage(img)} aria-label={t("admin.upload.remove")}><Trash2 /></Button>
            </div>
          </div>
        ))}
        <ImageUploader value={newImage} onChange={add} label={sf(t, "addSlide")} aspect="aspect-[4/5]" />
      </div>
    </section>
  );
}

const buildSocialConfig = (t) => ({
  endpoint: "/admin/social-links",
  title: sf(t, "social"),
  description: sf(t, "socialText"),
  singular: t("adminx.socialLink"),
  fields: [
    { name: "platform", label: sf(t, "platform"), type: "select", required: true, options: socialPlatforms },
    { name: "url", label: sf(t, "url"), type: "url", required: true, placeholder: "https://instagram.com/yourstore", wide: true },
    { name: "label", label: sf(t, "label"), hint: sf(t, "labelHint") },
    { name: "order", label: t("admin.catalog.order"), type: "number", defaultValue: 0 },
    { name: "isActive", label: sf(t, "visible"), type: "checkbox", defaultValue: true },
  ],
  columns: [
    {
      label: sf(t, "platform"),
      render: (link) => {
        const Icon = getSocialIcon(link.platform);
        return <span className="flex items-center gap-2 font-medium"><Icon className="h-4 w-4" /> {link.label}</span>;
      },
    },
    { label: sf(t, "url"), className: "hidden md:table-cell max-w-xs truncate text-muted-foreground", render: (link) => <span dir="ltr">{link.url}</span> },
  ],
});

function AdminStorefront() {
  const { t } = useT();
  const socialConfig = useMemo(() => buildSocialConfig(t), [t]);
  return (
    <div className="space-y-5">
      <PageHeader title={sf(t, "title")} description={sf(t, "subtitle")} />
      <AnnouncementCard />
      <HeroImagesCard />
      <EntityManager config={socialConfig} />
    </div>
  );
}

export default AdminStorefront;
