"use client";

import React, { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  FileText,
  Paperclip,
  Sparkles,
} from "lucide-react";
import { DeveloperAppShell } from "@/components/layout/DeveloperAppShell";
import { BriefBreakdownCard } from "@/components/invitations/BriefBreakdownCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useDeveloperStore } from "@/hooks/useDeveloperStore";
import { useMidnightToast } from "@/components/ui/toast";
import { formatRelativeDate } from "@/lib/utils";

export default function InvitationBriefDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { invitations, createOrRegenerateProposalDraft } = useDeveloperStore();
  const { notify } = useMidnightToast();

  const invitation = invitations.find((i) => i.id === id);

  if (!invitation) {
    return (
      <DeveloperAppShell title="Invitation Not Found">
        <EmptyState
          icon={FileText}
          title="Invitation not found"
          description="Return to your invitations list."
          action={
            <Button asChild>
              <Link href="/invitations">Back to Invitations</Link>
            </Button>
          }
        />
      </DeveloperAppShell>
    );
  }

  const handleOpenProposalBuilder = () => {
    createOrRegenerateProposalDraft(invitation.id);
    notify({
      title: "Proposal draft prepared",
      description: "Preserves all Confirmed quotes and open clarification items.",
      variant: "success",
    });
    router.push("/proposals");
  };

  return (
    <DeveloperAppShell
      title={invitation.projectTitle}
      subtitle={`Client: ${invitation.clientName} (${invitation.clientCompany}) · ${invitation.category}`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link href="/invitations">
              <ArrowLeft className="h-4 w-4" />
              <span>All Invitations</span>
            </Link>
          </Button>

          <Button onClick={handleOpenProposalBuilder}>
            <Sparkles className="h-4 w-4" />
            <span>Open Grounded Proposal Builder</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Summary & Clarity Indicator */}
        <Card>
          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{invitation.category}</Badge>
                <Badge variant="default">{invitation.projectStatus}</Badge>
                <Badge variant="secondary">Target: {invitation.targetTimeline}</Badge>
              </div>
              <span className="text-sm font-semibold text-[var(--br-text)] tabular-nums">
                Brief Clarity: {invitation.clarityScore}%
              </span>
            </div>
            <Progress value={invitation.clarityScore} />
            <div className="flex flex-wrap gap-1.5">
              {invitation.requiredSkills.map((s) => (
                <Badge key={s} variant="secondary">
                  {s}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Original Client Request (Kept strictly separate from structured brief) */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Original Client Request (Verbatim Source Text)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <blockquote className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-4 text-sm text-[var(--br-text)] leading-relaxed">
              {invitation.originalClientRequest}
            </blockquote>
          </CardContent>
        </Card>

        {/* Structured Brief: Confirmed, Unclear, Missing */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#3A7D53] uppercase tracking-wider tabular-nums">
              Confirmed ({invitation.confirmedRequirements.length})
            </h3>
            {invitation.confirmedRequirements.map((item) => (
              <BriefBreakdownCard key={item.id} item={item} />
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#A47218] uppercase tracking-wider tabular-nums">
              Unclear ({invitation.unclearRequirements.length})
            </h3>
            {invitation.unclearRequirements.length === 0 ? (
              <Card>
                <CardContent className="p-4 text-xs text-[var(--br-muted)]">
                  No unclear items flagged.
                </CardContent>
              </Card>
            ) : (
              invitation.unclearRequirements.map((item) => (
                <BriefBreakdownCard key={item.id} item={item} />
              ))
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#B83E39] uppercase tracking-wider tabular-nums">
              Missing ({invitation.missingInformation.length})
            </h3>
            {invitation.missingInformation.length === 0 ? (
              <Card>
                <CardContent className="p-4 text-xs text-[var(--br-muted)]">
                  No missing specs flagged.
                </CardContent>
              </Card>
            ) : (
              invitation.missingInformation.map((item) => (
                <BriefBreakdownCard key={item.id} item={item} />
              ))
            )}
          </div>
        </div>

        {/* Deliverables, Clarifications, Attachments */}
        <div className="grid gap-5 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Deliverables Checklist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm">
              {invitation.deliverablesChecklist.map((d, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[var(--br-text)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5DAA79]" />
                  <span>{d}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <CircleHelp className="h-4 w-4 text-[var(--br-accent)]" />
                <span>Client Clarification Answers</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {invitation.clarifications.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3 text-xs space-y-1"
                >
                  <p className="font-semibold text-[var(--br-text)]">{c.question}</p>
                  {c.answer ? (
                    <p className="text-[#3A7D53]">
                      Answer: {c.answer}{" "}
                      {c.answeredAt && (
                        <span className="text-[var(--br-muted)] tabular-nums">
                          ({formatRelativeDate(c.answeredAt)})
                        </span>
                      )}
                    </p>
                  ) : (
                    <p className="text-[#A47218]">Awaiting client response</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">References &amp; Attachments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {invitation.attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-2 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] px-3 py-2 text-[var(--br-text)]"
                >
                  <Paperclip className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                  <span className="tabular-nums">
                    {att.name} ({att.size})
                  </span>
                </div>
              ))}
              {invitation.references.map((r) => (
                <a
                  key={r.id}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-[var(--br-accent)] hover:underline"
                >
                  ↗ {r.label}
                </a>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DeveloperAppShell>
  );
}
