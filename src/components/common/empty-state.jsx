import { cn } from "@/lib/utils";

/** Friendly placeholder for empty lists, no results and errors. */
function EmptyState({ icon: Icon, title, description, action, className, tone = "pink" }) {
  const tints = { pink: "bg-tint-pink text-primary", lilac: "bg-tint-lilac text-accent", red: "bg-destructive/10 text-destructive" };
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 px-6 py-14 text-center", className)}>
      {Icon && (
        <div className={cn("grid h-20 w-20 place-items-center rounded-[1.75rem] shadow-clay animate-float", tints[tone])}>
          <Icon className="h-9 w-9" aria-hidden />
        </div>
      )}
      <h3 className="mt-3 font-heading text-xl font-semibold">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export default EmptyState;
