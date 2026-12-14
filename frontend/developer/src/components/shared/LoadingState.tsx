import React from "react";
import { cn } from "@/lib/utils";

export function LoadingState({
  label = "Loading developer workspace...",
  rows = 3,
  className,
}: {
  label?: string;
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-4", className)} role="status" aria-label={label}>
      <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--br-text-secondary)]">
        <span className="h-2 w-2 rounded-full bg-[var(--br-accent)]" />
        <span>{label}</span>
      </div>
      <div className="grid gap-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
