import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative w-full rounded-xl border p-4 [&>svg~*]:pl-7 [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:h-4 [&>svg]:w-4",
  {
    variants: {
      variant: {
        default:
          "border-[var(--br-border)] bg-[var(--br-surface)] text-[var(--br-text)] [&>svg]:text-[var(--br-accent)]",
        info:
          "border-[#49A8CF]/35 bg-[#49A8CF]/10 text-[var(--br-text)] [&>svg]:text-[#49A8CF]",
        success:
          "border-[#5DAA79]/35 bg-[#5DAA79]/10 text-[var(--br-text)] [&>svg]:text-[#5DAA79]",
        warning:
          "border-[#E7AD42]/40 bg-[#E7AD42]/10 text-[var(--br-text)] [&>svg]:text-[#E7AD42]",
        destructive:
          "border-[#D85C57]/35 bg-[#D85C57]/10 text-[var(--br-text)] [&>svg]:text-[#D85C57]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
));
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-semibold leading-none tracking-tight text-[var(--br-text)]", className)}
    {...props}
  />
));
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm text-[var(--br-text-secondary)] leading-relaxed", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };
