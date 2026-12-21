import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useT } from "@/i18n";

/**
 * App-wide confirmation popup that replaces window.confirm.
 *
 *   const confirm = useConfirm();
 *   if (!(await confirm({ title, description, confirmLabel, tone: "danger" }))) return;
 *
 * tone: "danger" (delete), "warning" (disable), "default" (enable).
 * Resolves true when confirmed, false when cancelled or dismissed.
 */
const ConfirmContext = createContext(null);

const TONES = {
  danger: { icon: AlertTriangle, iconClass: "bg-destructive/10 text-destructive", button: "destructive" },
  warning: { icon: EyeOff, iconClass: "bg-amber-500/10 text-amber-600", button: "default" },
  default: { icon: Eye, iconClass: "bg-primary/10 text-primary", button: "default" },
};

export function ConfirmProvider({ children }) {
  const { t } = useT();
  const [options, setOptions] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((opts) => {
    // A new request cancels any popup that is still open.
    resolver.current?.(false);
    setOptions(opts);
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setOptions(null);
  };

  const tone = TONES[options?.tone] || TONES.default;
  const Icon = options?.icon || tone.icon;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog open={Boolean(options)} onOpenChange={(open) => !open && close(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader className="flex-row items-start gap-3">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone.iconClass}`}>
              <Icon className="h-5 w-5" />
            </span>
            <div className="space-y-1.5">
              <DialogTitle>{options?.title}</DialogTitle>
              {options?.description && <DialogDescription>{options.description}</DialogDescription>}
            </div>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => close(false)}>
              {options?.cancelLabel || t("common.cancel")}
            </Button>
            <Button type="button" variant={tone.button} onClick={() => close(true)} autoFocus>
              {options?.confirmLabel || t("common.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm must be used inside <ConfirmProvider>");
  return confirm;
}
