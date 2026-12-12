"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Eye,
  Lock,
  Play,
  Send,
  UploadCloud,
  UserRound,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { MilestoneStatusBadge } from "@/components/shared/ProjectStatusBadge";
import { cn, formatShortDate } from "@/lib/utils";
import { Milestone } from "@/types";

interface FreelancerMilestoneCardProps {
  milestone: Milestone;
  isPhaseLocked: boolean;
  previewVersion?: string;
  openAnnotationCount?: number;
  onToggleDeliverable: (deliverableId: string) => void;
  onStartWork: () => void;
  onMarkReadyForReview: () => void;
  onOpenAttachPreview: () => void;
}

export function FreelancerMilestoneCard({
  milestone,
  isPhaseLocked,
  previewVersion,
  openAnnotationCount = 0,
  onToggleDeliverable,
  onStartWork,
  onMarkReadyForReview,
  onOpenAttachPreview,
}: FreelancerMilestoneCardProps) {
  const isApproved = milestone.status === "Approved";
  const isInReview = milestone.status === "In Review";
  const hasChangeRequest = Boolean(milestone.changeRequestNote);

  return (
    <Card
      className={cn(
        "transition-all",
        isInReview && "border-[#E7AD42]/50",
        isApproved && "border-[#5DAA79]/45",
        hasChangeRequest && !isApproved && "border-[#D85C57]/45",
        isPhaseLocked && "opacity-75"
      )}
    >
      <CardContent className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{milestone.phaseTitle}</Badge>
              <MilestoneStatusBadge status={milestone.status} />
              {previewVersion && (
                <Badge variant="default">Preview {previewVersion}</Badge>
              )}
              {openAnnotationCount > 0 && (
                <Badge variant="warning" className="tabular-nums">
                  {openAnnotationCount} open client{" "}
                  {openAnnotationCount === 1 ? "annotation" : "annotations"}
                </Badge>
              )}
              {isPhaseLocked && (
                <Badge variant="outline" className="text-[var(--br-muted)]">
                  <Lock className="h-3 w-3" />
                  <span>Locked until prior phase approved by Client</span>
                </Badge>
              )}
            </div>

            <h3 className="text-base font-semibold text-[var(--br-text)]">
              {milestone.title}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--br-text-secondary)] leading-relaxed">
              {milestone.description}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1 text-xs text-[var(--br-text-secondary)] tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-[var(--br-text)] font-medium">
              <UserRound className="h-3.5 w-3.5 text-[var(--br-accent)]" />
              {milestone.assignedSpecialist}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-[var(--br-muted)]" />
              Due {formatShortDate(milestone.dueDate)}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--br-text-secondary)]">Deliverable Completion</span>
            <span className="font-semibold text-[var(--br-text)] tabular-nums">
              {milestone.progress}%
            </span>
          </div>
          <Progress
            value={milestone.progress}
            indicatorClassName={
              isApproved
                ? "bg-[#5DAA79]"
                : isInReview
                  ? "bg-[#E7AD42]"
                  : undefined
            }
          />
        </div>

        <div className="space-y-2 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--br-muted)]">
            Deliverables Checklist
          </p>
          <div className="space-y-2">
            {milestone.deliverables.map((del) => (
              <label
                key={del.id}
                className={cn(
                  "flex items-center gap-2.5 text-xs sm:text-sm",
                  isPhaseLocked || isApproved
                    ? "cursor-not-allowed text-[var(--br-muted)]"
                    : "cursor-pointer text-[var(--br-text)]"
                )}
              >
                <Checkbox
                  checked={del.completed}
                  disabled={isPhaseLocked || isApproved}
                  onCheckedChange={() => onToggleDeliverable(del.id)}
                />
                <span className={del.completed ? "line-through text-[var(--br-muted)]" : ""}>
                  {del.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {milestone.changeRequestNote && (
          <div className="flex items-start gap-2.5 rounded-lg border border-[#D85C57]/35 bg-[#D85C57]/[0.07] p-3.5 text-xs text-[var(--br-text)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D85C57]" />
            <div>
              <p className="font-semibold text-[#B83E39]">Client Requested Changes</p>
              <p className="mt-0.5 text-[var(--br-text-secondary)] leading-relaxed">
                {milestone.changeRequestNote}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {milestone.reviewScreenshotId && (
              <Button asChild variant="outline" size="sm">
                <Link href={`/freelancer/reviews?screen=${milestone.reviewScreenshotId}`}>
                  <Eye className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                  <span>Inspect Client Feedback</span>
                </Link>
              </Button>
            )}
            {isApproved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3A7D53]">
                <CheckCircle2 className="h-4 w-4 text-[#5DAA79]" />
                <span>Approved by Client</span>
              </span>
            )}
          </div>

          {!isPhaseLocked && !isApproved && (
            <div className="flex flex-wrap items-center gap-2">
              {milestone.status === "Not Started" && (
                <Button type="button" variant="outline" size="sm" onClick={onStartWork}>
                  <Play className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                  <span>Start Phase</span>
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenAttachPreview}
              >
                <UploadCloud className="h-3.5 w-3.5 text-[#49A8CF]" />
                <span>
                  {milestone.reviewScreenshotId ? "Upload Updated Preview" : "Attach Preview & Submit"}
                </span>
              </Button>

              {milestone.status !== "In Review" && (
                <Button
                  type="button"
                  size="sm"
                  onClick={onMarkReadyForReview}
                >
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
