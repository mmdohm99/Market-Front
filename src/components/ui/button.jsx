import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "btn-base inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold tracking-[0.01em] transition-[transform,box-shadow,background-color,color] duration-500 [transition-timing-function:var(--ease-elegant)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] active:duration-150 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "btn-glossy bg-primary bg-brand-button text-primary-foreground shadow-clay-primary hover:-translate-y-px active:shadow-clay-pressed",
        accent:
          "btn-glossy bg-accent text-accent-foreground shadow-clay-sm hover:-translate-y-px active:shadow-clay-pressed",
        destructive:
          "btn-glossy bg-destructive text-destructive-foreground shadow-clay-sm hover:-translate-y-px hover:shadow-[0_14px_28px_-12px_hsl(var(--destructive)/0.6)] active:shadow-clay-pressed",
        outline:
          "bg-card text-foreground shadow-clay-sm ring-1 ring-inset ring-primary/10 hover:-translate-y-px hover:bg-tint-pink hover:text-primary hover:ring-primary/25 active:shadow-clay-pressed",
        secondary:
          "bg-secondary text-secondary-foreground shadow-clay-sm hover:-translate-y-px hover:shadow-clay active:shadow-clay-pressed",
        ghost: "hover:bg-primary/[0.07] hover:text-primary",
        link: "text-primary underline-offset-4 hover:underline",
        soft: "bg-primary/10 text-primary hover:-translate-y-px hover:bg-primary/15 hover:shadow-clay-sm",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-xs",
        lg: "h-14 px-8 text-base",
        icon: "h-11 w-11",
        "icon-sm": "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading && <Loader2 className="animate-spin" aria-hidden />}
            {children}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
