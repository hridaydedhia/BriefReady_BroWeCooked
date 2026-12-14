"use client";

import React from "react";
import { CheckCircle2, FileText, ShieldCheck, Sparkles, Star, X } from "lucide-react";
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
  onPreviewProfile?: (candidate: FreelancerCandidate) => void;
  onSelectSpecialist: (candidate: FreelancerCandidate) => void;
}

export function FreelancerComparison({
  candidates,
  onRemove,
  onPreviewProfile,
  onSelectSpecialist,
}: FreelancerComparisonProps) {
  if (candidates.length === 0) return null;

  return (
    <Card className="border-[var(--br-accent)]/30">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Side-by-Side Specialist Comparison ({candidates.length})</CardTitle>
            <p className="mt-1 text-xs text-[#929DB3]">
              Compare project skill coverage, portfolio proof, experience, rates, and tailored execution plans.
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
                <TableHead key={c.id} className="min-w-[230px]">
                  <div className="flex items-center justify-between gap-2 normal-case tracking-normal">
                    <div>
                      <span className="text-sm font-semibold text-[#F4F6FC] block">
                        {c.name}
                      </span>
                      <span className="text-[11px] font-normal text-[#929DB3] line-clamp-1">
                        {c.title}
                      </span>
                    </div>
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
              <TableCell className="text-xs font-medium text-[#929DB3]">
                Suitability &amp; Fit
              </TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="violet">
                      <Sparkles className="h-3 w-3" />
                      <span>{c.matchScore}% Fit</span>
                    </Badge>
                    {c.matchEvaluation?.isFreelancerTailored && (
                      <Badge variant="success" className="text-[10px]">
                        Tailored Pitch
                      </Badge>
                    )}
                  </div>
                  {c.matchEvaluation && (
                    <p className="text-[11px] font-medium text-[#B4C0FF]">
                      {c.matchEvaluation.suitabilityVerdict}
                    </p>
                  )}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="text-xs font-medium text-[#929DB3]">
                Dimension Scores
              </TableCell>
              {candidates.map((c) => {
                const dims = c.matchEvaluation?.dimensions;
                return (
                  <TableCell key={c.id} className="text-[11px] space-y-1">
                    {dims ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-[#929DB3]">Skills:</span>
                          <span className="font-semibold text-[#F4F6FC]">{dims.skillFit}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#929DB3]">Portfolio &amp; Domain:</span>
                          <span className="font-semibold text-[#F4F6FC]">
                            {dims.domainAndPortfolioFit}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#929DB3]">Experience:</span>
                          <span className="font-semibold text-[#F4F6FC]">
                            {dims.experienceFit}%
                          </span>
                        </div>
                      </>
                    ) : (
                      <span className="text-[#929DB3]">Select a project to score</span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>

            <TableRow>
              <TableCell className="text-xs font-medium text-[#929DB3]">
                Skills Matched vs Gaps
              </TableCell>
              {candidates.map((c) => {
                const ev = c.matchEvaluation;
                return (
                  <TableCell key={c.id} className="space-y-1.5 text-[11px]">
                    {ev ? (
                      <>
                        <div className="flex flex-wrap gap-1">
                          {ev.matchedSkills.slice(0, 4).map((m) => (
                            <Badge key={m.skill} variant="success" className="text-[10px]">
                              ✓ {m.skill}
                            </Badge>
                          ))}
                        </div>
                        {ev.missingSkills.length > 0 && (
                          <p className="text-[10px] text-[#FBBF24]">
                            Missing:{" "}
                            {ev.missingSkills
                              .slice(0, 3)
                              .map((m) => m.skill)
                              .join(", ")}
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {c.skills.slice(0, 4).map((s) => (
                          <Badge key={s} variant="secondary" className="text-[10px]">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>

            <TableRow>
              <TableCell className="text-xs font-medium text-[#929DB3]">
                Experience &amp; Verification
              </TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="text-xs space-y-1">
                  <p className="font-semibold text-[#F4F6FC]">
                    {c.yearsOfExperience ?? 0} yrs ·{" "}
                    {c.profileStatus === "approved" ? (
                      <span className="inline-flex items-center gap-1 text-[#34D399]">
                        <ShieldCheck className="h-3 w-3" /> Verified
                      </span>
                    ) : (
                      <span className="text-[#929DB3]">Registered</span>
                    )}
                  </p>
                  <p className="text-[11px] text-[#929DB3]">
                    {c.ratingCount > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-[#FBBF24] fill-[#FBBF24]" />
                        {c.rating.toFixed(1)} ({c.projectsCompleted} done · {c.completionRatio}%)
                      </span>
                    ) : (
                      <span>{c.projectsCompleted} completed on BriefReady</span>
                    )}
                  </p>
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="text-xs font-medium text-[#929DB3]">
                Relevant Portfolio Proof
              </TableCell>
              {candidates.map((c) => {
                const rel = c.matchEvaluation?.relevantPortfolioProjects || [];
                const fallbackCount = c.portfolioProjects?.length || 0;
                return (
                  <TableCell key={c.id} className="text-xs space-y-1">
                    {rel.length > 0 ? (
                      rel.slice(0, 2).map((p) => (
                        <div key={p.id} className="rounded-lg bg-white/[0.03] p-1.5">
                          <p className="font-medium text-[#F4F6FC] truncate">{p.title}</p>
                          <p className="text-[10px] text-[#34D399] truncate">
                            {p.outcomeImpact || p.matchedTechnologies.slice(0, 3).join(" · ")}
                          </p>
                        </div>
                      ))
                    ) : (
                      <span className="text-[11px] text-[#929DB3]">
                        {fallbackCount} portfolio case {fallbackCount === 1 ? "study" : "studies"}
                      </span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>

            <TableRow>
              <TableCell className="text-xs font-medium text-[#929DB3]">
                Rate &amp; Availability
              </TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="text-xs space-y-1">
                  <p className="font-semibold text-[#34D399]">
                    {c.startingRate !== null && c.startingRate !== undefined
                      ? `${c.currency || "USD"} ${c.startingRate} (${c.pricingType || "Hourly"})`
                      : "Flexible Rate"}
                  </p>
                  <p className="text-[11px] text-[#F4F6FC]">{c.availability}</p>
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="text-xs font-medium text-[#929DB3]">
                Match Rationale &amp; Phase 1
              </TableCell>
              {candidates.map((c) => (
                <TableCell key={c.id} className="text-[11px] text-[#929DB3] space-y-1.5">
                  <p className="text-[#F4F6FC]">{c.matchExplanation}</p>
                  <p className="text-[#B4C0FF]">
                    Phase 1: {c.tailoredProposal.firstMilestoneFocus}
                  </p>
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell />
              {candidates.map((c) => (
                <TableCell key={c.id} className="space-y-2">
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => onSelectSpecialist(c)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Appoint {c.name.split(" ")[0]}</span>
                  </Button>
                  {onPreviewProfile && (
                    <Button
                      size="sm"
                      variant="glass"
                      className="w-full"
                      onClick={() => onPreviewProfile(c)}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Inspect Full Profile</span>
                    </Button>
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
