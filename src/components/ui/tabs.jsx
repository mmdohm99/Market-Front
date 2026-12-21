import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { useSlidingIndicator, indicatorClass } from "@/hooks/use-sliding-indicator";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

/** Tab strip with one clay pill that glides behind the active trigger. */
const TabsList = React.forwardRef(({ className, children, ...props }, ref) => {
  const { lang } = useT();
  const { containerRef, style } = useSlidingIndicator([lang]);
  const setRefs = React.useCallback(
    (node) => {
      containerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [containerRef, ref],
  );

  return (
    <TabsPrimitive.List
      ref={setRefs}
      className={cn(
        "no-scrollbar relative inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl bg-input p-1.5 shadow-clay-inset",
        className,
      )}
      {...props}
    >
      <span aria-hidden className={cn(indicatorClass, "rounded-xl bg-card shadow-clay-sm")} style={style} />
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "relative z-10 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors duration-300 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-primary",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn("mt-5 focus-visible:outline-none data-[state=active]:animate-fade-in", className)}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
