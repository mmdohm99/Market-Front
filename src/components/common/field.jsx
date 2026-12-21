import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Label + control + optional hint/error, with correct a11y wiring. */
function Field({ id, label, required, hint, error, className, children }) {
  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label htmlFor={id} className="text-sm font-semibold">
          {label}
          {required && <span className="ms-0.5 text-primary" aria-hidden>*</span>}
        </Label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export default Field;
