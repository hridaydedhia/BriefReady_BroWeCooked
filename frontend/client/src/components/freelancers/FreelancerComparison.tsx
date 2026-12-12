"use client";

import React from "react";
import { CheckCircle2, Star, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FreelancerCandidate } from "@/types";

interface FreelancerComparisonProps {
  candidates: FreelancerCandidate[];
  onRemove: (id: string) => void;
  onSelectSpecialist: (candidate: FreelancerCandidate) => void;
}

export function FreelancerComparison({
  candidates,
  onRemove,
  onSelectSpecialist,
}: FreelancerComparisonProps) {
  if (candidates.length === 0) return null;

  return (
    <Card className="border-[var(--br-accent)]/30">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Side-by-Side Specialist Comparison ({candidates.length})</CardTitle>
            <p className="mt-1 text-xs text-[var(--br-text-secondary)]">
              Compare verified delivery metrics, timeline approach, and match rationale.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-44">Criteria</TableHead>
              {candidates.map((c) => (
                <TableHead key={c.id} className="min-w-[210px]">
                  <div className="flex items-center justify-between gap-2 normal-case tracking-normal">
                    <span className="text-sm font-semibold text-[var(--br-text)]">{c.name}</span>
                    <button
                      type="button"
                      onClick={() => onRemove(c.id)}
                      aria-label={`Remove ${c.name} from comparison`}
                      className="rounded-md p-1 text-[var(--br-muted)] hover:bg-[var(--br-surface-alt)] hover:text-[var(--br-text)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="text-xs font-medium text-[var(--br-muted)]">Match Fit</TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id}>
                  <Badge variant="default" className="tabular-nums">
                    {c.matchScore}% Brief Fit
                  </Badge>
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell className="text-xs font-medium text-[var(--br-muted)]">
                Rating &amp; Reviews
              </TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="text-xs tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--br-text)]">
                    <Star className="h-3.5 w-3.5 text-[#E7AD42] fill-[#E7AD42]" />
                    {c.rating.toFixed(2)}
                  </span>{" "}
                  <span className="text-[var(--br-muted)]">({c.ratingCount} ratings)</span>
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell className="text-xs font-medium text-[var(--br-muted)]">
                Completion Ratio
              </TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="text-xs font-semibold text-[#3A7D53] tabular-nums">
                  {c.completionRatio}% ({c.projectsCompleted} completed)
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell className="text-xs font-medium text-[var(--br-muted)]">Availability</TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="text-xs text-[var(--br-text)]">
                  {c.availability}
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell className="text-xs font-medium text-[var(--br-muted)]">
                Proposed Timeline
              </TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="text-xs font-medium text-[var(--br-accent)]">
                  {c.tailoredProposal.estimatedTimeline}
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell className="text-xs font-medium text-[var(--br-muted)]">
                Phase 1 Focus
              </TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="text-xs text-[var(--br-text-secondary)]">
                  {c.tailoredProposal.firstMilestoneFocus}
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell />
              {candidates.map((c) => (
                <TableCell key={c.id}>
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => onSelectSpecialist(c)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Select {c.name.split(" ")[0]}</span>
                  </Button>
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
