import { useRef, useState } from "react";
import { ImagePlus, Loader2, Star, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import SmartImage from "@/components/common/smart-image";
import { api, getErrorMessage } from "@/api/client";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;

/** Validation errors carry an i18n key (error.i18nKey) so callers can translate them. */
function uploadError(key, message) {
  const error = new Error(message);
  error.i18nKey = key;
  return error;
}

export async function uploadImage(file) {
  if (!file.type.startsWith("image/")) throw uploadError("admin.upload.notImage", "Please choose an image file");
  if (file.size > MAX_BYTES) throw uploadError("admin.upload.tooBig", "Images must be 5 MB or smaller");
  const body = new FormData();
  body.append("my_file", file);
  const { data } = await api.post("/admin/products/upload-image", body, { timeout: 60000 });
  return data.result.secure_url || data.result.url;
}

function useUploader() {
  const { toast } = useToast();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const run = async (files) => {
    setBusy(true);
    try {
      const urls = [];
      for (const file of files) urls.push(await uploadImage(file));
      return urls;
    } catch (error) {
      toast({
        title: t("admin.upload.failed"),
        description: error.response ? getErrorMessage(error) : error.i18nKey ? t(error.i18nKey) : error.message,
        variant: "destructive",
      });
      return [];
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}

function DropZone({ onFiles, busy, multiple, className, children }) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);
  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); }}
      disabled={busy}
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4 text-center text-sm transition",
        over ? "border-primary bg-primary/5" : "border-border bg-input/60 hover:border-primary/50",
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => { onFiles([...e.target.files]); e.target.value = ""; }}
      />
      {busy ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : <ImagePlus className="h-6 w-6 text-primary" />}
      {children}
    </button>
  );
}

/** Single image (banner, category, logo, hero). */
export function ImageUploader({ value, onChange, label, aspect = "aspect-video" }) {
  const { t } = useT();
  const { busy, run } = useUploader();
  const onFiles = async (files) => {
    const [url] = await run(files.slice(0, 1));
    if (url) onChange(url);
  };

  if (value) {
    return (
      <div className={cn("relative overflow-hidden rounded-2xl shadow-clay-sm", aspect)}>
        <SmartImage src={value} alt="" width={700} className="h-full w-full" />
        <button type="button" onClick={() => onChange("")} aria-label={t("admin.upload.remove")} className="absolute end-2 top-2 grid h-8 w-8 place-items-center rounded-xl bg-card/90 shadow-clay-sm">
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }
  return (
    <DropZone onFiles={onFiles} busy={busy} className={aspect}>
      <span className="font-semibold">{busy ? t("admin.upload.uploading") : label || t("admin.upload.image")}</span>
      <span className="text-xs text-muted-foreground">{t("admin.upload.hint")}</span>
    </DropZone>
  );
}

/** Product gallery: first image is the main one; star another to make it main. */
export function MultiImageUploader({ images, onChange, max = 8 }) {
  const { t } = useT();
  const { busy, run } = useUploader();
  const onFiles = async (files) => {
    const urls = await run(files.slice(0, max - images.length));
    if (urls.length) onChange([...images, ...urls]);
  };
  const remove = (url) => onChange(images.filter((u) => u !== url));
  const makeMain = (url) => onChange([url, ...images.filter((u) => u !== url)]);

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {images.map((url, i) => (
        <div key={url} className="group relative aspect-square overflow-hidden rounded-2xl shadow-clay-sm">
          <SmartImage src={url} alt="" width={300} className="h-full w-full" />
          {i === 0 && <span className="absolute start-2 top-2 rounded-full bg-primary bg-brand-button px-2 py-0.5 text-[10px] font-bold text-primary-foreground">{t("admin.upload.main")}</span>}
          <div className="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
            {i > 0 && (
              <button type="button" onClick={() => makeMain(url)} aria-label={t("admin.upload.makeMain")} className="grid h-7 w-7 place-items-center rounded-lg bg-card/90">
                <Star className="h-3.5 w-3.5" />
              </button>
            )}
            <button type="button" onClick={() => remove(url)} aria-label={t("admin.upload.remove")} className="grid h-7 w-7 place-items-center rounded-lg bg-card/90 text-destructive">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
      {images.length < max && (
        <DropZone onFiles={onFiles} busy={busy} multiple className="aspect-square">
          <span className="text-xs font-semibold">{busy ? t("admin.upload.uploading") : t("admin.upload.addPhotos")}</span>
        </DropZone>
      )}
    </div>
  );
}
