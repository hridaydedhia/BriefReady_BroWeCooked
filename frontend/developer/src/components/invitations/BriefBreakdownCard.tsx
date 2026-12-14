import React from "react";
import { AlertCircle, CheckCircle2, CircleHelp, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BriefRequirement } from "@/types";

export function BriefBreakdownCard({ item }: { item: BriefRequirement }) {
  const isConfirmed = item.category === "confirmed";
  const isUnclear = item.category === "unclear";

  return (
    <Card>
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {isConfirmed ? (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" />
              <span>Confirmed</span>
            </Badge>
          ) : isUnclear ? (
            <Badge variant="warning">
              <CircleHelp className="h-3 w-3" />
              <span>Unclear</span>
            </Badge>
          ) : (
            <Badge variant="destructive">
              <AlertCircle className="h-3 w-3" />
              <span>Missing</span>
            </Badge>
          )}
          <Badge variant="secondary">{item.domainTag}</Badge>
        </div>

        <div>
          <h4 className="text-sm sm:text-base font-semibold text-[var(--br-text)]">
            {item.title}
          </h4>
          <p className="mt-1 text-xs sm:text-sm text-[var(--br-text-secondary)] leading-relaxed">
            {item.description}
          </p>
        </div>

        {isConfirmed && item.supportingQuote && (
          <div className="rounded-lg border border-[#5DAA79]/25 bg-[#5DAA79]/[0.07] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3A7D53] flex items-center gap-1.5 mb-1">
              <Quote className="h-3 w-3" />
              <span>Exact Supporting Quote from Client Request</span>
            </p>
            <p className="text-xs italic text-[var(--br-text)]">&ldquo;{item.supportingQuote}&rdquo;</p>
          </div>
        )}

        {!isConfirmed && item.clarificationNote && (
          <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3 text-xs text-[var(--br-text)]">
            <span className="font-semibold text-[#A47218]">Open Note: </span>
            {item.clarificationNote}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
