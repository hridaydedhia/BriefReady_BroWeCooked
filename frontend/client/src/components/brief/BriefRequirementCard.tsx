"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Quote,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BriefRequirement } from "@/types";

interface BriefRequirementCardProps {
  requirement: BriefRequirement;
  actionSlot?: React.ReactNode;
}

export function BriefRequirementCard({
  requirement,
  actionSlot,
}: BriefRequirementCardProps) {
  const [expanded, setExpanded] = useState(true);

  const isConfirmed = requirement.category === "confirmed";
  const isUnclear = requirement.category === "unclear";

  return (
    <Card className="transition-colors">
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {isConfirmed ? (
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Confirmed from Brief</span>
                </Badge>
              ) : isUnclear ? (
                <Badge variant="warning">
                  <CircleHelp className="h-3 w-3" />
                  <span>Needs Clarification</span>
                </Badge>
              ) : (
                <Badge variant="destructive">
                  <AlertCircle className="h-3 w-3" />
                  <span>What We Still Need to Know</span>
                </Badge>
              )}
              <Badge variant="secondary">{requirement.domainTag}</Badge>
            </div>
            <h4 className="text-sm sm:text-base font-semibold text-[var(--br-text)]">
              {requirement.title}
            </h4>
            <p className="text-xs sm:text-sm text-[var(--br-text-secondary)] leading-relaxed">
              {requirement.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label="Toggle requirement evidence"
            className="rounded-lg p-1.5 text-[var(--br-muted)] hover:bg-[var(--br-surface-alt)] hover:text-[var(--br-text)] transition-colors"
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        {expanded && (
          <div className="space-y-2.5 pt-1">
            {isConfirmed && requirement.supportingQuote && (
              <div className="rounded-lg border border-[#5DAA79]/30 bg-[#5DAA79]/[0.06] p-3.5">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#3A7D53]">
                  <Quote className="h-3 w-3 text-[#5DAA79]" />
                  <span>
                    {requirement.resolvedByClarificationId
                      ? "Confirmed Source / Clarification Evidence"
                      : "Exact Quote from Your Brief"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm italic text-[var(--br-text)] leading-relaxed">
                  &ldquo;{requirement.supportingQuote}&rdquo;
                </p>
              </div>
            )}

            {requirement.clarificationAnswer &&
              requirement.clarificationAnswer !== requirement.supportingQuote && (
                <div className="rounded-lg border border-[#5DAA79]/25 bg-[#5DAA79]/[0.05] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3A7D53] mb-1">
                    Confirmed in Clarification Q&amp;A
                  </p>
                  <p className="text-xs text-[var(--br-text)] leading-relaxed">
                    {requirement.clarificationAnswer}
                  </p>
                </div>
              )}

            {!isConfirmed && requirement.clarificationNote && (
              <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--br-muted)] mb-1">
                  Why This Matters
                </p>
                <p className="text-xs text-[var(--br-text-secondary)] leading-relaxed">
                  {requirement.clarificationNote}
                </p>
              </div>
            )}

            {!isConfirmed && requirement.aiSuggestion && (
              <div className="rounded-lg border border-[#49A8CF]/30 bg-[#49A8CF]/[0.06] p-3.5">
                <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#267B9E]">
                  <Sparkles className="h-3 w-3 text-[#49A8CF]" />
                  <span>Suggested Option (Not Confirmed Yet)</span>
                </p>
                <p className="text-xs text-[var(--br-text)] leading-relaxed">
                  {requirement.aiSuggestion}
                </p>
              </div>
            )}

            {actionSlot && <div className="pt-1">{actionSlot}</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
