"use client";

import React from "react";
import Link from "next/link";
import { CalendarDays, Eye, Lock, Send, UploadCloud, UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { MilestoneStatusBadge } from "@/components/shared/StatusBadges";
import { DeveloperMilestone, MilestoneStatus } from "@/types";
import { cn, formatShortDate } from "@/lib/utils";

export function MilestoneBoardCard({
  milestone,
  isPhaseLocked,
  onToggleDeliverable,
  onStatusChange,
  onOpenPreviewUpload,
}: {
  milestone: DeveloperMilestone;
  isPhaseLocked: boolean;
  onToggleDeliverable: (deliverableId: string) => void;
  onStatusChange: (status: MilestoneStatus) => void;
  onOpenPreviewUpload: () => void;
}) {
  return (
    <Card
      className={cn(
        isPhaseLocked && "opacity-75",
        milestone.status === "In review" && "border-[#E7AD42]/50",
        milestone.status === "Approved" && "border-[#5DAA79]/45"
      )}
    >
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{milestone.phaseTitle}</Badge>
              <MilestoneStatusBadge status={milestone.status} />
              {isPhaseLocked && (
                <Badge variant="outline" className="text-[var(--br-text-secondary)]">
                  <Lock className="h-3 w-3" />
                  <span>Locked until prior phase approved</span>
                </Badge>
              )}
            </div>
            <h4 className="text-base font-semibold text-[var(--br-text)]">{milestone.name}</h4>
            <p className="text-xs sm:text-sm text-[var(--br-text-secondary)]">{milestone.description}</p>
          </div>

          <div className="flex flex-col items-end gap-1 text-xs text-[var(--br-text-secondary)] tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--br-text)]">
              <UserRound className="h-3.5 w-3.5 text-[var(--br-accent)]" />
              {milestone.assignedOwner}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-[var(--br-muted)]" />
              Due {formatShortDate(milestone.dueDate)}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--br-text-secondary)]">Deliverables Progress</span>
            <span className="font-semibold text-[var(--br-text)] tabular-nums">{milestone.progress}%</span>
          </div>
          <Progress
            value={milestone.progress}
            indicatorClassName={
              milestone.status === "Approved"
                ? "bg-[#5DAA79]"
                : milestone.status === "In review"
                  ? "bg-[#E7AD42]"
                  : undefined
            }
          />
        </div>

        <div className="space-y-2 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5">
          {milestone.deliverables.map((d) => (
            <label
              key={d.id}
              className={cn(
                "flex items-center gap-2.5 text-xs sm:text-sm",
                isPhaseLocked
                  ? "cursor-not-allowed text-[var(--br-muted)]"
                  : "cursor-pointer text-[var(--br-text)]"
              )}
            >
              <Checkbox
                checked={d.completed}
                disabled={isPhaseLocked || milestone.status === "Approved"}
                onCheckedChange={() => onToggleDeliverable(d.id)}
              />
              <span className={d.completed ? "line-through text-[var(--br-muted)]" : ""}>
                {d.label}
              </span>
            </label>
          ))}
        </div>

        {milestone.clientFeedback && (
          <div className="rounded-lg border border-[#E7AD42]/35 bg-[#E7AD42]/10 p-3 text-xs text-[var(--br-text)]">
            <span className="font-semibold text-[#A47218]">Client Feedback: </span>
            {milestone.clientFeedback}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {milestone.previewId && (
              <Button asChild variant="outline" size="sm">
                <Link href="/reviews">
                  <Eye className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                  <span>Inspect Annotations</span>
                </Link>
              </Button>
            )}
            {!isPhaseLocked && milestone.status !== "Approved" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenPreviewUpload}
              >
                <UploadCloud className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                <span>Attach Preview</span>
              </Button>
            )}
          </div>

          {!isPhaseLocked && milestone.status !== "Approved" && (
            <div className="flex flex-wrap items-center gap-2">
              {milestone.status === "Not started" && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onStatusChange("In progress")}
                >
                  Start Work
                </Button>
              )}
              {milestone.status === "In progress" && (
                <Button size="sm" onClick={() => onStatusChange("In review")}>
                  <Send className="h-3.5 w-3.5" />
                  <span>Mark Ready for Client Review</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
