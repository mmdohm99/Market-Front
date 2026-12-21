import * as React from "react";
import { cn } from "@/lib/utils";
import { fieldClass } from "./input";

const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea className={cn(fieldClass, "min-h-[96px] py-3", className)} ref={ref} {...props} />
));
Textarea.displayName = "Textarea";

export { Textarea };
