"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  Globe,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AnnotationStatusBadge } from "@/components/shared/ProjectStatusBadge";
import { AnnotationStatus, VisualAnnotation } from "@/types";
import { cn, formatRelativeDate, formatTimestamp } from "@/lib/utils";

interface FreelancerAIInterpretationPanelProps {
  annotation: VisualAnnotation;
  selected: boolean;
  onSelect: () => void;
  onReviewInterpretation: (
    action: "accepted" | "edited" | "rejected",
    editedSummary?: string
  ) => void;
  onUpdateStatus: (status: AnnotationStatus) => void;
}

export function FreelancerAIInterpretationPanel({
  annotation,
  selected,
  onSelect,
  onReviewInterpretation,
  onUpdateStatus,
}: FreelancerAIInterpretationPanelProps) {
  const ai = annotation.aiInterpretation;
  const [editing, setEditing] = useState(false);
  const [draftNote, setDraftNote] = useState(
    ai?.specialistEditedNote || ai?.proposedAction || ""
  );

  const reviewState = ai?.specialistReviewState ?? "pending_specialist";

  const handleSaveEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!draftNote.trim()) return;
    onReviewInterpretation("edited", draftNote.trim());
    setEditing(false);
  };

  return (
    <Card
      onClick={onSelect}
      className={cn(
        "cursor-pointer transition-all",
        selected
          ? "border-[var(--br-accent)] ring-1 ring-[var(--br-accent)]/25 bg-[var(--br-surface-alt)]"
          : "hover:border-[var(--br-accent)]/40"
      )}
    >
      <CardContent className="p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white tabular-nums",
                annotation.status === "Resolved" ? "bg-[#5DAA79]" : "bg-[#3478C8]"
              )}
            >
              {annotation.indexNumber}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--br-text)]">
                {annotation.authorName}{" "}
                <span className="font-normal text-[var(--br-muted)]">
                  ({annotation.authorRole})
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--br-muted)] tabular-nums">
                <span>
                  {formatRelativeDate(annotation.updatedAt || annotation.createdAt)} ·{" "}
                  {annotation.shape === "pin" ? "Point Pin" : "Region Highlight"}
                </span>
                {typeof annotation.timestampSec === "number" && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#8B9CFF]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#C4CEFF]">
                    <Clock className="h-2.5 w-2.5" />
                    {formatTimestamp(annotation.timestampSec)}
                  </span>
                )}
                {typeof annotation.pageNumber === "number" && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#8B9CFF]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#C4CEFF]">
                    <FileText className="h-2.5 w-2.5" />
                    Page {annotation.pageNumber}
                  </span>
                )}
                {annotation.websiteUrl && (
                  <span
                    title={annotation.websiteUrl}
                    className="inline-flex items-center gap-1 rounded bg-[#49A8CF]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#7DD3FC]"
                  >
                    <Globe className="h-2.5 w-2.5" />
                    <span className="max-w-[130px] truncate">
                      {(() => {
                        try {
                          return new URL(annotation.websiteUrl).hostname;
                        } catch {
                          return annotation.websiteUrl;
                        }
                      })()}
                    </span>
                    {annotation.websiteViewport && (
                      <span className="text-[9px] uppercase opacity-80">
                        · {annotation.websiteViewport}
                      </span>
                    )}
                    {typeof annotation.scrollY === "number" && annotation.scrollY > 0 && (
                      <span className="text-[9px] opacity-80">· y:{annotation.scrollY}px</span>
                    )}
                  </span>
                )}
              </div>
            </div>
          </div>

          <AnnotationStatusBadge status={annotation.status} />
        </div>

        <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3 text-xs sm:text-sm text-[var(--br-text)] leading-relaxed">
          &ldquo;{annotation.comment}&rdquo;
        </div>

        {ai && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="rounded-lg border border-[#49A8CF]/30 bg-[#49A8CF]/[0.06] p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D8C7FF]">
                <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
                <span>AI Interpretation Suggestion</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge variant="outline" className="text-[10px]">
                  Impact: {ai.impactLevel}
                </Badge>
                {reviewState === "accepted" && <Badge variant="success">Accepted</Badge>}
                {reviewState === "edited" && <Badge variant="default">Edited</Badge>}
                {reviewState === "rejected" && <Badge variant="destructive">Rejected</Badge>}
                {reviewState === "pending_specialist" && (
                  <Badge variant="warning">Needs Specialist Review</Badge>
                )}
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <p className="text-[var(--br-text)] font-medium">{ai.summary}</p>
              <p className="text-[var(--br-text-secondary)]">
                <span className="font-semibold text-[var(--br-text)]">Proposed Action: </span>
                {ai.specialistEditedNote || ai.proposedAction}
              </p>
              <p className="text-[11px] text-[var(--br-muted)]">
                Component: <span className="text-[var(--br-accent)] font-medium">{ai.affectedComponent}</span>
                {ai.briefContextRef ? ` · Ref: ${ai.briefContextRef}` : ""}
              </p>
            </div>

            {editing ? (
              <div className="space-y-2 pt-1">
                <Textarea
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  rows={3}
                  placeholder="Write your confirmed implementation plan for the client..."
                  className="text-xs"
                />
                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!draftNote.trim()}
                    onClick={handleSaveEdit}
                  >
                    Save Specialist Edit
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant={reviewState === "accepted" ? "success" : "outline"}
                  onClick={() => onReviewInterpretation("accepted")}
                  className="h-7 px-2.5 text-xs"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Accept</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setDraftNote(ai.specialistEditedNote || ai.proposedAction);
                    setEditing(true);
                  }}
                  className="h-7 px-2.5 text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit Plan</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={reviewState === "rejected" ? "destructive" : "ghost"}
                  onClick={() => onReviewInterpretation("rejected")}
                  className="h-7 px-2.5 text-xs"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reject</span>
                </Button>
              </div>
            )}
          </div>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--br-border)]"
        >
          <span className="text-[11px] text-[var(--br-muted)]">
            Visible to Client immediately
          </span>

          {annotation.status === "Resolved" ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onUpdateStatus("Open")}
              className="h-7 px-2.5 text-xs text-[var(--br-text-secondary)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reopen</span>
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="success"
              onClick={() => onUpdateStatus("Resolved")}
              className="h-7 px-2.5 text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Mark Feedback Resolved</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
