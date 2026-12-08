"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Info,
  RefreshCw,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ProposalStatusBadge } from "@/components/shared/StatusBadges";
import { DeveloperProposal } from "@/types";
import { formatRelativeDate } from "@/lib/utils";

export function ProposalEditorCard({
  proposal,
  canAcceptProjects,
  onSaveEdit,
  onRegenerateDraft,
  onSubmitProposal,
  onWithdrawProposal,
  onAcceptProject,
  onDeclineProject,
}: {
  proposal: DeveloperProposal;
  canAcceptProjects: boolean;
  onSaveEdit: (updates: {
    summary: string;
    relevantExperience: string;
    approachSteps: string[];
    portfolioRefs: string[];
    estimatedTimeline: string;
  }) => void;
  onRegenerateDraft: () => void;
  onSubmitProposal: () => void;
  onWithdrawProposal: () => void;
  onAcceptProject: () => void;
  onDeclineProject: () => void;
}) {
  const [editing, setEditing] = useState(proposal.status === "Draft");
  const [summary, setSummary] = useState(proposal.summary);
  const [experience, setExperience] = useState(proposal.relevantExperience);
  const [stepsText, setStepsText] = useState(proposal.approachSteps.join("\n"));
  const [portfolioText, setPortfolioText] = useState(proposal.portfolioRefs.join("\n"));
  const [timeline, setTimeline] = useState(proposal.estimatedTimeline);

  const handleSave = () => {
    onSaveEdit({
      summary,
      relevantExperience: experience,
      approachSteps: stepsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      portfolioRefs: portfolioText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      estimatedTimeline: timeline,
    });
    setEditing(false);
  };

  return (
    <Card className={proposal.status === "Selected" ? "border-[#5DAA79]/50" : ""}>
      <CardHeader className="pb-3 border-b border-[var(--br-border)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <ProposalStatusBadge status={proposal.status} />
              <Badge variant={proposal.fidelity.passed ? "success" : "warning"}>
                <ShieldCheck className="h-3 w-3" />
                <span>
                  {proposal.fidelity.passed
                    ? "Fidelity Check Passed"
                    : "Fidelity Warning"}
                </span>
              </Badge>
            </div>
            <CardTitle>{proposal.projectTitle}</CardTitle>
            <p className="text-xs text-[var(--br-text-secondary)] tabular-nums">
              Client: {proposal.clientName}
              {proposal.submittedAt && ` · Submitted ${formatRelativeDate(proposal.submittedAt)}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {proposal.status === "Draft" && (
              <>
                <Button variant="outline" size="sm" onClick={onRegenerateDraft}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Regenerate Grounded Draft</span>
                </Button>
                {!editing && (
                  <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <div className="rounded-lg border border-[#49A8CF]/25 bg-[#49A8CF]/[0.07] px-3.5 py-2.5 text-xs text-[var(--br-text)] flex items-start gap-2">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#49A8CF]" />
          <span>{proposal.aiDraftNotice}</span>
        </div>

        {!proposal.fidelity.passed && (
          <div className="rounded-lg border border-[#E7AD42]/40 bg-[#E7AD42]/10 p-3.5 text-xs space-y-1">
            <p className="font-semibold text-[#A47218] flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-[#E7AD42]" />
              Fidelity Verification Warning — Review Before Submitting
            </p>
            <ul className="list-disc pl-5 text-[var(--br-text)] space-y-0.5">
              {proposal.fidelity.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-[#5DAA79]/25 bg-[#5DAA79]/[0.06] p-3.5 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3A7D53] tabular-nums">
              Preserved Confirmed Facts ({proposal.fidelity.confirmedFactsPreserved}/
              {proposal.fidelity.totalConfirmedFacts})
            </p>
            <ul className="space-y-1 text-xs text-[var(--br-text)]">
              {proposal.preservedConfirmedFacts.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5DAA79]" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-[#E7AD42]/30 bg-[#E7AD42]/[0.07] p-3.5 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A47218] tabular-nums">
              Acknowledged Open Questions ({proposal.acknowledgedOpenQuestions.length})
            </p>
            {proposal.acknowledgedOpenQuestions.length === 0 ? (
              <p className="text-xs text-[var(--br-text-secondary)]">No open questions pending.</p>
            ) : (
              <ul className="space-y-1 text-xs text-[var(--br-text)]">
                {proposal.acknowledgedOpenQuestions.map((q, idx) => (
                  <li key={idx}>• {q}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {editing ? (
          <div className="space-y-4 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-4">
            <div className="space-y-1.5">
              <Label>Proposal Summary</Label>
              <Textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Relevant Experience &amp; Strengths</Label>
              <Textarea
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                rows={2}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Phase Approach (one step per line)</Label>
                <Textarea
                  value={stepsText}
                  onChange={(e) => setStepsText(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Portfolio References (one URL per line)</Label>
                <Textarea
                  value={portfolioText}
                  onChange={(e) => setPortfolioText(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Estimated Timeline (aligned to brief)</Label>
              <Input
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave}>
                Save &amp; Verify Fidelity
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-sm">
            <p className="text-[var(--br-text)] leading-relaxed">{proposal.summary}</p>
            <p className="text-xs text-[var(--br-text-secondary)]">
              <span className="font-semibold text-[var(--br-accent)]">Relevant Experience: </span>
              {proposal.relevantExperience}
            </p>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[var(--br-text-secondary)]">Proposed Phases:</p>
              <ul className="space-y-1 text-xs text-[var(--br-text)]">
                {proposal.approachSteps.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--br-border)] pt-4">
          <span className="text-xs text-[var(--br-text-secondary)] tabular-nums">
            Timeline: <span className="font-medium text-[var(--br-text)]">{proposal.estimatedTimeline}</span>
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {proposal.status === "Draft" && (
              <Button
                size="sm"
                disabled={!proposal.fidelity.passed}
                onClick={onSubmitProposal}
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit Proposal</span>
              </Button>
            )}

            {proposal.status === "Submitted" && (
              <Button size="sm" variant="outline" onClick={onWithdrawProposal}>
                Withdraw Proposal
              </Button>
            )}

            {proposal.status === "Selected" && (
              <>
                <Button size="sm" variant="destructive" onClick={onDeclineProject}>
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Decline Project</span>
                </Button>
                <Button
                  size="sm"
                  variant="success"
                  disabled={!canAcceptProjects}
                  title={
                    canAcceptProjects
                      ? "Accept project and initialize Lead Workspace"
                      : "Switch to Freelancer mode to accept projects"
                  }
                  onClick={onAcceptProject}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Accept Project as Lead</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
