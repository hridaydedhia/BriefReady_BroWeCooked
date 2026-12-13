"use client";

import React, { useState } from "react";
import { CheckCircle2, Edit3, Sparkles, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AnnotationAIInterpretation } from "@/types";

interface AIInterpretationCardProps {
  interpretation: AnnotationAIInterpretation;
  onSpecialistAction: (
    action: "accepted" | "edited" | "rejected",
    editedSummary?: string
  ) => void;
  readOnly?: boolean;
}

export function AIInterpretationCard({
  interpretation,
  onSpecialistAction,
  readOnly = false,
}: AIInterpretationCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftSummary, setDraftSummary] = useState(interpretation.summary);

  const reviewBadge =
    interpretation.specialistReviewState === "accepted" ? (
      <Badge variant="success">Specialist Accepted</Badge>
    ) : interpretation.specialistReviewState === "edited" ? (
      <Badge variant="default">Specialist Edited</Badge>
    ) : interpretation.specialistReviewState === "rejected" ? (
      <Badge variant="destructive">Specialist Rejected</Badge>
    ) : (
      <Badge variant="warning">Awaiting Specialist Review</Badge>
    );

  return (
    <div className="rounded-lg border border-[#49A8CF]/30 bg-[#49A8CF]/[0.06] p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
          <Sparkles className="h-3 w-3 text-[#A78BFA]" />
          <span>AI Interpretation Suggestion</span>
        </span>
        {reviewBadge}
      </div>

      {editing && !readOnly ? (
        <div className="space-y-2">
          <Textarea
            value={draftSummary}
            onChange={(e) => setDraftSummary(e.target.value)}
            rows={2}
            className="text-xs"
          />
          <div className="flex justify-end gap-2">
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
              onClick={() => {
                onSpecialistAction("edited", draftSummary.trim());
                setEditing(false);
              }}
            >
              Save Interpretation
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5 text-xs">
          <p className="text-[var(--br-text)] font-medium leading-relaxed">
            {interpretation.summary}
          </p>
          <p className="text-[var(--br-text-secondary)] leading-relaxed">
            <span className="text-[var(--br-accent)] font-medium">Proposed Action: </span>
            {interpretation.specialistEditedNote || interpretation.proposedAction}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-[var(--br-muted)]">
            <span>Target: {interpretation.affectedComponent}</span>
            <span>·</span>
            <span>Impact: {interpretation.impactLevel}</span>
          </div>
        </div>
      )}

      {!editing && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--br-border)] pt-2.5">
          <span className="text-[10px] text-[var(--br-muted)]">
            {readOnly
              ? "Specialist review gate — actioned in Developer Portal"
              : "Specialist Review Gate:"}
          </span>
          {!readOnly && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setEditing(true)}
                className="h-7 px-2 text-[11px]"
              >
                <Edit3 className="h-3 w-3" />
                <span>Edit</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onSpecialistAction("rejected")}
                className="h-7 px-2 text-[11px] text-[#FB7185] hover:text-[#FDA4AF]"
              >
                <XCircle className="h-3 w-3" />
                <span>Reject</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="success"
                onClick={() => onSpecialistAction("accepted")}
                className="h-7 px-2.5 text-[11px]"
              >
                <CheckCircle2 className="h-3 w-3" />
                <span>Accept</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
