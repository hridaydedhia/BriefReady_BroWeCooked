import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[#3478C8]/25 bg-[#3478C8]/10 text-[#255FA6] dark:text-[#7EB4F0]",
        secondary:
          "border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text-secondary)]",
        violet:
          "border-[#49A8CF]/30 bg-[#49A8CF]/10 text-[#267B9E] dark:text-[#7AC7E8]",
        success:
          "border-[#5DAA79]/30 bg-[#5DAA79]/12 text-[#3A7D53] dark:text-[#7FD19C]",
        warning:
          "border-[#E7AD42]/35 bg-[#E7AD42]/14 text-[#A47218] dark:text-[#F0C165]",
        destructive:
          "border-[#D85C57]/30 bg-[#D85C57]/12 text-[#B83E39] dark:text-[#F08682]",
        outline:
          "border-[var(--br-border)] bg-transparent text-[var(--br-text)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
