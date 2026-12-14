"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CircleDot,
  Clock,
  Edit3,
  FileText,
  Globe,
  MapPin,
  RotateCcw,
  Square,
  Tag,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AIInterpretationCard } from "@/components/annotations/AIInterpretationCard";
import { AnnotationStatus, VisualAnnotation } from "@/types";
import { cn, formatRelativeDate, formatTimestamp } from "@/lib/utils";

interface AnnotationCommentProps {
  annotation: VisualAnnotation;
  selected: boolean;
  onSelect: () => void;
  onStatusChange: (status: AnnotationStatus) => void;
  onReviewInterpretation: (
    action: "accepted" | "edited" | "rejected",
    editedSummary?: string
  ) => void;
  onEditComment?: (updatedComment: string) => void;
  onJumpToAnchor?: () => void;
  readOnlyInterpretation?: boolean;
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
  onEditComment,
  onJumpToAnchor,
  readOnlyInterpretation = false,
}: AnnotationCommentProps) {
  const [editing, setEditing] = useState(false);
  const [draftComment, setDraftComment] = useState(annotation.comment);

  const handleSaveComment = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const cleaned = draftComment.trim();
    if (!cleaned || !onEditComment) return;
    onEditComment(cleaned);
    setEditing(false);
  };

  let websiteHost = annotation.websiteUrl;
  if (annotation.websiteUrl) {
    try {
      websiteHost = new URL(annotation.websiteUrl).hostname;
    } catch {
      websiteHost = annotation.websiteUrl;
    }
  }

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
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--br-accent-soft)] border border-[var(--br-accent)]/35 text-xs font-semibold text-[var(--br-accent)] tabular-nums">
              {annotation.indexNumber}
            </span>
            <Badge variant={STATUS_BADGE_MAP[annotation.status]}>
              {annotation.status}
            </Badge>
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--br-muted)]">
              {annotation.shape === "pin" ? (
                <MapPin className="h-3 w-3" />
              ) : annotation.regionStyle === "box" ? (
                <Square className="h-3 w-3" />
              ) : (
                <CircleDot className="h-3 w-3" />
              )}
              {annotation.shape === "pin"
                ? "Pin"
                : annotation.regionStyle === "box"
                  ? "Box"
                  : "Circle"}
            </span>

            {annotation.categoryTag && (
              <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-[#C7D2FE]">
                <Tag className="h-2.5 w-2.5 text-[#8B9CFF]" />
                {annotation.categoryTag}
              </span>
            )}

            {annotation.priority && (
              <Badge
                variant={
                  annotation.priority === "high"
                    ? "destructive"
                    : annotation.priority === "medium"
                      ? "warning"
                      : "success"
                }
                className="text-[9px] uppercase px-1.5 py-0"
              >
                {annotation.priority}
              </Badge>
            )}

            {typeof annotation.timestampSec === "number" && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect();
                  onJumpToAnchor?.();
                }}
                className="inline-flex items-center gap-1 rounded border border-[#8B9CFF]/35 bg-[#8B9CFF]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#C4CEFF] hover:bg-[#8B9CFF]/25 tabular-nums"
              >
                <Clock className="h-2.5 w-2.5" />
                <span>{formatTimestamp(annotation.timestampSec)}</span>
              </button>
            )}

            {typeof annotation.pageNumber === "number" && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect();
                  onJumpToAnchor?.();
                }}
                className="inline-flex items-center gap-1 rounded border border-[#8B9CFF]/35 bg-[#8B9CFF]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#C4CEFF] hover:bg-[#8B9CFF]/25 tabular-nums"
              >
                <FileText className="h-2.5 w-2.5" />
                <span>Page {annotation.pageNumber}</span>
              </button>
            )}

            {websiteHost && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect();
                  onJumpToAnchor?.();
                }}
                title={annotation.websiteUrl}
                className="inline-flex items-center gap-1 rounded border border-[#49A8CF]/35 bg-[#49A8CF]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#7DD3FC] hover:bg-[#49A8CF]/25 tabular-nums"
              >
                <Globe className="h-2.5 w-2.5" />
                <span className="max-w-[140px] truncate">{websiteHost}</span>
                {annotation.websiteViewport && (
                  <span className="text-[9px] uppercase opacity-80">
                    · {annotation.websiteViewport}
                  </span>
                )}
                {typeof annotation.scrollY === "number" && annotation.scrollY > 0 && (
                  <span className="text-[9px] opacity-80">· y:{annotation.scrollY}px</span>
                )}
              </button>
            )}
          </div>

          <span className="text-[11px] text-[var(--br-muted)] tabular-nums shrink-0">
            {formatRelativeDate(annotation.updatedAt || annotation.createdAt)}
          </span>
        </div>

        {editing ? (
          <form
            onSubmit={handleSaveComment}
            onClick={(e) => e.stopPropagation()}
            className="space-y-2"
          >
            <Textarea
              value={draftComment}
              onChange={(e) => setDraftComment(e.target.value)}
              rows={3}
              className="text-xs sm:text-sm"
              autoFocus
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDraftComment(annotation.comment);
                  setEditing(false);
                }}
                className="h-7 px-2.5 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!draftComment.trim()}
                className="h-7 px-2.5 text-xs"
              >
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-[var(--br-text)] leading-relaxed">
            {annotation.comment}
            {annotation.updatedAt && (
              <span className="ml-1.5 text-[10px] text-[var(--br-muted)]">(edited)</span>
            )}
          </p>
        )}

        {annotation.aiInterpretation && (
          <AIInterpretationCard
            interpretation={annotation.aiInterpretation}
            onSpecialistAction={onReviewInterpretation}
            readOnly={readOnlyInterpretation}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-[var(--br-muted)]">
            By {annotation.authorName} ({annotation.authorRole})
          </span>
          <div className="flex items-center gap-1.5">
            {onEditComment && !editing && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  setDraftComment(annotation.comment);
                  setEditing(true);
                }}
                className="h-7 px-2 text-[11px]"
              >
                <Edit3 className="h-3 w-3" />
                <span>Edit</span>
              </Button>
            )}

            {annotation.status === "Resolved" ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange("Open");
                }}
                className="h-7 px-2.5 text-[11px]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reopen</span>
              </Button>
            ) : (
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
        </div>
      </CardContent>
    </Card>
  );
}
