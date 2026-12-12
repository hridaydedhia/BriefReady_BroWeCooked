"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  FolderKanban,
  UploadCloud,
} from "lucide-react";
import { FreelancerAppShell } from "@/components/freelancer/FreelancerAppShell";
import { MilestoneStatusBadge, ProjectStatusBadge } from "@/components/shared/ProjectStatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { StickyNotesBoard } from "@/components/dashboard/StickyNotesBoard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUnifiedWorkspace } from "@/hooks/useClientStore";
import { formatRelativeDate, formatShortDate, getGreeting, getInitials } from "@/lib/utils";

export default function FreelancerDashboardPage() {
  const { authSession, freelancerProfile, projects, screenshots, annotations } =
    useUnifiedWorkspace();

  const activeProjects = projects.filter(
    (p) =>
      p.status === "in_progress" ||
      p.status === "awaiting_approval" ||
      p.milestones.length > 0
  );
  const flagship = activeProjects[0];

  const allMilestones = activeProjects.flatMap((p) => p.milestones);
  const inReviewCount = allMilestones.filter((m) => m.status === "In Review").length;
  const approvedCount = allMilestones.filter((m) => m.status === "Approved").length;
  const changeRequests = allMilestones.filter(
    (m) => Boolean(m.changeRequestNote) && m.status !== "Approved"
  );
  const openAnnotations = annotations.filter((a) => a.status !== "Resolved");

  const displayName =
    freelancerProfile.fullName?.trim() ||
    authSession?.displayName?.trim() ||
    authSession?.email?.split("@")[0] ||
    "Specialist";

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const kpis = [
    {
      label: "Active Projects",
      value: activeProjects.length,
      icon: FolderKanban,
      accent: "text-[#3478C8]",
      sub: "Assigned workspaces",
    },
    {
      label: "Milestones In Review",
      value: inReviewCount,
      icon: Clock,
      accent: "text-[#A47218]",
      sub: "Awaiting client sign-off",
    },
    {
      label: "Open Annotations",
      value: openAnnotations.length,
      icon: Eye,
      accent: "text-[#267B9E]",
      sub: "Visual review queue",
    },
    {
      label: "Approved Phases",
      value: approvedCount,
      icon: CheckCircle2,
      accent: "text-[#3A7D53]",
      sub: "Signed off by client",
    },
  ];

  return (
    <FreelancerAppShell
      title="Specialist Overview"
      subtitle={`${getGreeting()}, ${displayName} · Delivery schedule, milestones, and client review queue`}
    >
      <div className="space-y-6">
        {/* Clean Executive Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] px-5 py-4 shadow-exec">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3E4A5B] text-sm font-semibold text-white">
              {getInitials(displayName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-[var(--br-text)]">
                  {getGreeting()}, {displayName}
                </h2>
                <Badge variant="default">Developer Portal</Badge>
              </div>
              <p className="text-xs text-[var(--br-text-secondary)] flex flex-wrap items-center gap-1.5 mt-0.5 tabular-nums">
                <CalendarDays className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                <span>{todayFormatted}</span>
                {freelancerProfile.title && (
                  <>
                    <span>·</span>
                    <span>{freelancerProfile.title}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link href="/freelancer/onboarding">
              <span>View / Edit Profile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Unified KPI Bar */}
        <Card>
          <CardContent className="p-0">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--br-border)]">
              {kpis.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="p-4 sm:p-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--br-muted)]">
                        {item.label}
                      </span>
                      <Icon className={`h-4 w-4 ${item.accent}`} />
                    </div>
                    <p className={`text-2xl font-semibold tabular-nums ${item.accent}`}>
                      {item.value}
                    </p>
                    <p className="text-xs text-[var(--br-text-secondary)]">{item.sub}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Client Change Request Alert */}
        {changeRequests.length > 0 && (
          <Card className="border-[#D85C57]/40 bg-[#D85C57]/[0.06]">
            <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D85C57]" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[var(--br-text)]">
                    Client Requested Revisions on {changeRequests[0].title}
                  </p>
                  <p className="text-xs text-[var(--br-text-secondary)]">
                    &ldquo;{changeRequests[0].changeRequestNote}&rdquo;
                  </p>
                </div>
              </div>
              <Button asChild size="sm" variant="outline" className="shrink-0">
                <Link href="/freelancer/milestones">
                  <UploadCloud className="h-4 w-4 text-[var(--br-accent)]" />
                  <span>Upload Updated Preview</span>
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Active Project Card or Clean Empty State */}
        {flagship ? (
          <Card>
            <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <ProjectStatusBadge status={flagship.status} />
                  {flagship.clientName && (
                    <Badge variant="secondary">
                      Client: {flagship.clientName}
                      {flagship.clientCompany ? ` (${flagship.clientCompany})` : ""}
                    </Badge>
                  )}
                  <Badge variant="default" className="tabular-nums">
                    {screenshots.filter((s) => s.projectId === flagship.id).length} Preview Versions
                  </Badge>
                </div>
                <CardTitle className="text-lg text-[var(--br-text)]">
                  {flagship.title}
                </CardTitle>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/freelancer/projects/${flagship.id}`}>
                    <span>Open Project Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/freelancer/milestones">
                    <UploadCloud className="h-3.5 w-3.5" />
                    <span>Manage Milestones</span>
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs sm:text-sm text-[var(--br-text-secondary)] max-w-3xl leading-relaxed">
                {flagship.summary}
              </p>

              {flagship.milestones.length > 0 && (
                <div className="rounded-lg border border-[var(--br-border)] overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Phase</TableHead>
                        <TableHead>Milestone</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Completion</TableHead>
                        <TableHead className="text-right">Target Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {flagship.milestones.map((ms) => (
                        <TableRow key={ms.id}>
                          <TableCell className="text-xs font-medium text-[var(--br-muted)]">
                            {ms.phaseTitle}
                          </TableCell>
                          <TableCell className="text-sm font-medium text-[var(--br-text)]">
                            {ms.title}
                          </TableCell>
                          <TableCell>
                            <MilestoneStatusBadge status={ms.status} />
                          </TableCell>
                          <TableCell className="w-44">
                            <div className="flex items-center gap-2">
                              <Progress value={ms.progress} className="h-1.5" />
                              <span className="text-xs font-medium text-[var(--br-text)] tabular-nums">
                                {ms.progress}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-xs text-[var(--br-text-secondary)] tabular-nums">
                            {formatShortDate(ms.dueDate)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <EmptyState
            icon={FolderKanban}
            title="No assigned projects yet"
            description="Once a client selects you for a project, it will appear here with milestones, deliverables, and visual reviews."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/freelancer/onboarding">Review Your Profile</Link>
              </Button>
            }
          />
        )}

        {/* Recent Client Visual Annotations + Personal Post-it Notes */}
        <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr] items-start">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Eye className="h-4 w-4 text-[var(--br-accent)]" />
                <span>Recent Client Visual Feedback</span>
              </CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/freelancer/reviews">
                  <span>Open Full Queue</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {annotations.length === 0 ? (
                <p className="text-xs text-[var(--br-text-secondary)]">
                  No client annotations yet. Submit a preview to receive pinned visual feedback.
                </p>
              ) : (
                annotations.slice(0, 5).map((ann) => (
                  <Link
                    key={ann.id}
                    href={`/freelancer/reviews?screen=${ann.screenshotId}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5 hover:border-[var(--br-accent)]/45 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3478C8] text-xs font-bold text-white tabular-nums">
                        {ann.indexNumber}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--br-text)]">
                          {ann.authorName} ·{" "}
                          <span className="font-normal text-[var(--br-muted)] tabular-nums">
                            {formatRelativeDate(ann.createdAt)}
                          </span>
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--br-text-secondary)]">
                          &ldquo;{ann.comment}&rdquo;
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={ann.status === "Resolved" ? "success" : "warning"}
                      className="shrink-0 self-start sm:self-center"
                    >
                      {ann.status}
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <StickyNotesBoard
            storageKey={`briefready_freelancer_notes_${(
              authSession?.email ||
              authSession?.userId ||
              "freelancer"
            ).toLowerCase()}`}
            userId={authSession?.userId}
          />
        </div>
      </div>
    </FreelancerAppShell>
  );
}
