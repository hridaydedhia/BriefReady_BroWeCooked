import React from "react";
import { CheckCircle2, Clock, Eye, Lock } from "lucide-react";
import { Milestone } from "@/types";
import { cn, formatShortDate } from "@/lib/utils";

interface MilestoneTimelineProps {
  milestones: Milestone[];
}

export function MilestoneTimeline({ milestones }: MilestoneTimelineProps) {
  if (milestones.length === 0) return null;

  return (
    <div className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] p-5 shadow-exec">
      <p className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--br-text-secondary)]">
        Gated Phase Progression
      </p>
      <div className="grid gap-3 md:grid-cols-3">
        {milestones.map((ms, idx) => {
          const prevApproved = idx === 0 || milestones[idx - 1].status === "Approved";
          const locked = !prevApproved && ms.status === "Not Started";
          const Icon =
            ms.status === "Approved"
              ? CheckCircle2
              : ms.status === "In Review"
                ? Eye
                : locked
                  ? Lock
                  : Clock;

          return (
            <div
              key={ms.id}
              className={cn(
                "rounded-lg border p-3.5 transition-colors",
                ms.status === "Approved"
                  ? "border-[#5DAA79]/35 bg-[#5DAA79]/10"
                  : ms.status === "In Review"
                    ? "border-[#E7AD42]/40 bg-[#E7AD42]/10"
                    : ms.status === "In Progress"
                      ? "border-[#3478C8]/35 bg-[#3478C8]/10"
                      : "border-[var(--br-border)] bg-[var(--br-surface-alt)] opacity-75"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--br-text-secondary)]">
                  Phase {ms.phaseNumber}
                </span>
                <Icon
                  className={cn(
                    "h-4 w-4",
                    ms.status === "Approved"
                      ? "text-[#5DAA79]"
                      : ms.status === "In Review"
                        ? "text-[#E7AD42]"
                        : ms.status === "In Progress"
                          ? "text-[#3478C8]"
                          : "text-[var(--br-muted)]"
                  )}
                />
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[var(--br-text)] line-clamp-1">
                {ms.title}
              </p>
              <p className="mt-1 text-xs text-[var(--br-text-secondary)] tabular-nums">
                {locked ? "Locked · Awaiting prior approval" : `${ms.status} · Due ${formatShortDate(ms.dueDate)}`}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
