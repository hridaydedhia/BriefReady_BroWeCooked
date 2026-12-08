"use client";

import React from "react";
import { CheckCircle2, CircleDot, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AIInterpretationCard } from "@/components/annotations/AIInterpretationCard";
import { AnnotationStatus, VisualAnnotation } from "@/types";
import { cn, formatRelativeDate } from "@/lib/utils";

interface AnnotationCommentProps {
  annotation: VisualAnnotation;
  selected: boolean;
  onSelect: () => void;
  onStatusChange: (status: AnnotationStatus) => void;
  onReviewInterpretation: (
    action: "accepted" | "edited" | "rejected",
    editedSummary?: string
  ) => void;
}

const STATUS_BADGE_MAP: Record<
  AnnotationStatus,
  "warning" | "violet" | "default" | "success"
> = {
  Open: "warning",
  Interpreted: "violet",
  Accepted: "default",
  Resolved: "success",
};

export function AnnotationComment({
  annotation,
  selected,
  onSelect,
  onStatusChange,
  onReviewInterpretation,
}: AnnotationCommentProps) {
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
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--br-accent-soft)] border border-[var(--br-accent)]/35 text-xs font-semibold text-[var(--br-accent)] tabular-nums">
              {annotation.indexNumber}
            </span>
            <Badge variant={STATUS_BADGE_MAP[annotation.status]}>
              {annotation.status}
            </Badge>
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--br-muted)]">
              {annotation.shape === "pin" ? (
                <MapPin className="h-3 w-3" />
              ) : (
                <CircleDot className="h-3 w-3" />
              )}
              {annotation.shape === "pin" ? "Pin" : "Region"}
            </span>
          </div>

          <span className="text-[11px] text-[var(--br-muted)] tabular-nums">
            {formatRelativeDate(annotation.createdAt)}
          </span>
        </div>

        <p className="text-sm text-[var(--br-text)] leading-relaxed">{annotation.comment}</p>

        {annotation.aiInterpretation && (
          <AIInterpretationCard
            interpretation={annotation.aiInterpretation}
            onSpecialistAction={onReviewInterpretation}
          />
        )}

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-[var(--br-muted)]">
            By {annotation.authorName} ({annotation.authorRole})
          </span>
          {annotation.status !== "Resolved" && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onStatusChange("Resolved");
              }}
              className="h-7 px-2.5 text-[11px]"
            >
              <CheckCircle2 className="h-3 w-3 text-[#5DAA79]" />
              <span>Mark Resolved</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
