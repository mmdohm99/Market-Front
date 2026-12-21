import * as React from "react";
import { cn } from "@/lib/utils";

const fieldClass =
  "flex w-full rounded-2xl border-0 bg-input px-4 text-sm text-foreground shadow-clay-inset transition-shadow placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-50";

const Input = React.forwardRef(({ className, type, ...props }, ref) => (
  <input
    type={type}
    className={cn(fieldClass, "h-12 file:border-0 file:bg-transparent file:text-sm file:font-medium", className)}
    ref={ref}
    {...props}
  />
));
Input.displayName = "Input";

export { Input, fieldClass };
