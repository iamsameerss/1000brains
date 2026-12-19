// Source: shadcn/ui "badge" (radix-nova), https://ui.shadcn.com/docs/components/badge,
// via the platform design system. Licence: MIT. Adapted for the 1000brains palette.
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-3 py-1 text-xs font-medium font-body whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "border-accent/20 bg-accent/10 text-accent",
        primary: "border-primary/20 bg-primary/10 text-primary",
        outline: "border-border bg-surface/70 text-foreground backdrop-blur",
        mono: "border-accent/15 bg-accent/5 font-mono text-accent",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
