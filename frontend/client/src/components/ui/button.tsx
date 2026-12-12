import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--br-accent)] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--br-accent)] text-white font-medium shadow-exec hover:bg-[var(--br-accent-2)] active:scale-[0.99]",
        glass:
          "bg-[var(--br-surface)] text-[var(--br-text)] border border-[var(--br-border)] shadow-exec hover:bg-[var(--br-surface-alt)]",
        secondary:
          "bg-[var(--br-surface-alt)] text-[var(--br-text)] border border-[var(--br-border)] hover:bg-[var(--br-border)]/45",
        outline:
          "border border-[var(--br-border)] bg-[var(--br-surface)] text-[var(--br-text)] hover:bg-[var(--br-surface-alt)]",
        ghost:
          "text-[var(--br-text-secondary)] hover:text-[var(--br-text)] hover:bg-[var(--br-accent-soft)]",
        destructive:
          "bg-[#D85C57]/10 text-[#C24540] border border-[#D85C57]/30 hover:bg-[#D85C57]/20",
        success:
          "bg-[#5DAA79]/12 text-[#3F8559] border border-[#5DAA79]/30 hover:bg-[#5DAA79]/22",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-10 rounded-lg px-5 text-sm",
        icon: "h-8.5 w-8.5 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
