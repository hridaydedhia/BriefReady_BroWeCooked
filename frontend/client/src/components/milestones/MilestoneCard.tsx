"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Eye,
  Lock,
  MessageSquareWarning,
  UserRound,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { MilestoneStatusBadge } from "@/components/shared/ProjectStatusBadge";
import { cn, formatShortDate } from "@/lib/utils";
import { Milestone } from "@/types";

interface MilestoneCardProps {
  milestone: Milestone;
  isPhaseLocked?: boolean;
  onToggleDeliverable: (milestoneId: string, deliverableId: string) => void;
  onApprove: (milestoneId: string) => void;
  onRequestChanges: (milestoneId: string, note: string) => void;
}

export function MilestoneCard({
  milestone,
  isPhaseLocked = false,
  onToggleDeliverable,
  onApprove,
  onRequestChanges,
}: MilestoneCardProps) {
  const [changeModalOpen, setChangeModalOpen] = useState(false);
  const [changeNote, setChangeNote] = useState("");

  const isReviewable = milestone.status === "In Review" || milestone.status === "In Progress";

  const handleRequestSubmit = () => {
    if (!changeNote.trim()) return;
    onRequestChanges(milestone.id, changeNote.trim());
    setChangeNote("");
    setChangeModalOpen(false);
  };

  return (
    <>
      <Card
        className={cn(
          "transition-all",
          milestone.status === "In Review" && "border-[#E7AD42]/50",
          milestone.status === "Approved" && "border-[#5DAA79]/45",
          isPhaseLocked && "opacity-75"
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
              <h4 className="text-base font-semibold text-[var(--br-text)]">
                {milestone.title}
              </h4>
              <p className="text-xs sm:text-sm text-[var(--br-text-secondary)] leading-relaxed">
                {milestone.description}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1 text-xs text-[var(--br-text-secondary)] tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--br-text)]">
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
              <span className="font-semibold text-[var(--br-text)] tabular-nums">{milestone.progress}%</span>
            </div>
            <Progress
              value={milestone.progress}
              indicatorClassName={
                milestone.status === "Approved"
                  ? "bg-[#5DAA79]"
                  : milestone.status === "In Review"
                    ? "bg-[#E7AD42]"
                    : undefined
              }
            />
          </div>

          <div className="space-y-2 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--br-text-secondary)]">
              Deliverable Checklist
            </p>
            <div className="space-y-2">
              {milestone.deliverables.map((del) => (
                <label
                  key={del.id}
                  className={cn(
                    "flex items-center gap-2.5 text-xs sm:text-sm",
                    isPhaseLocked
                      ? "cursor-not-allowed text-[var(--br-muted)]"
                      : "cursor-pointer text-[var(--br-text)]"
                  )}
                >
                  <Checkbox
                    checked={del.completed}
                    disabled={isPhaseLocked || milestone.status === "Approved"}
                    onCheckedChange={() => onToggleDeliverable(milestone.id, del.id)}
                  />
                  <span className={del.completed ? "line-through text-[var(--br-muted)]" : ""}>
                    {del.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {milestone.changeRequestNote && (
            <div className="rounded-lg border border-[#D85C57]/30 bg-[#D85C57]/10 p-3 text-xs text-[var(--br-text)]">
              <span className="font-semibold text-[#B83E39]">Latest Change Request: </span>
              {milestone.changeRequestNote}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div>
              {milestone.reviewScreenshotId && (
                <Button asChild variant="glass" size="sm">
                  <Link href={`/client/projects/${milestone.projectId}/review`}>
                    <Eye className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                    <span>Open Visual Review</span>
                  </Link>
                </Button>
              )}
            </div>

            {!isPhaseLocked && milestone.status !== "Approved" && isReviewable && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setChangeModalOpen(true)}
                >
                  <MessageSquareWarning className="h-3.5 w-3.5 text-[#E7AD42]" />
                  <span>Request Changes</span>
                </Button>
                <Button
                  type="button"
                  variant="success"
                  size="sm"
                  onClick={() => onApprove(milestone.id)}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Approve Milestone</span>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={changeModalOpen} onOpenChange={setChangeModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Request Milestone Changes</DialogTitle>
            <DialogDescription>
              Describe the adjustments needed on &ldquo;{milestone.title}&rdquo;. This returns
              the milestone to In Progress status for your specialist.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={changeNote}
            onChange={(e) => setChangeNote(e.target.value)}
            placeholder="e.g., Update the dual-signoff urgency filter and verify mobile table spacing..."
            rows={4}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setChangeModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="default"
              disabled={!changeNote.trim()}
              onClick={handleRequestSubmit}
            >
              Submit Change Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
