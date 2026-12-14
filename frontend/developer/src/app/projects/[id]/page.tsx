"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  FolderKanban,
  GitBranch,
  MessageSquare,
  ShieldAlert,
  Users,
} from "lucide-react";
import { DeveloperAppShell } from "@/components/layout/DeveloperAppShell";
import { BriefBreakdownCard } from "@/components/invitations/BriefBreakdownCard";
import { MilestoneBoardCard } from "@/components/milestones/MilestoneBoardCard";
import { ProjectDomainWorkflowHub } from "@/components/projects/ProjectDomainWorkflowHub";
import { ScopeWatchCard } from "@/components/scope-watch/ScopeWatchCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeveloperStore } from "@/hooks/useDeveloperStore";
import { useMidnightToast } from "@/components/ui/toast";
import { DOMAIN_METADATA } from "@/lib/domainWorkflows";
import { formatRelativeDate, getInitials } from "@/lib/utils";
import { ProjectDomainKey } from "@/types";

export default function ActiveProjectWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    profile,
    projects,
    annotations,
    scopeWatch,
    threads,
    activityLog,
    toggleMilestoneDeliverable,
    updateMilestoneStatus,
    overrideScopeClassification,
    decideScopeChangeRequest,
    updateDomainStepStatus,
    addDomainReview,
    addDomainFeedback,
    addDomainSection,
    updateDomainSection,
    removeDomainSection,
  } = useDeveloperStore();
  const { notify } = useMidnightToast();

  const [activeTab, setActiveTab] = useState("workflow");
  const [initialDomain, setInitialDomain] = useState<ProjectDomainKey | undefined>(
    undefined
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const param = new URLSearchParams(window.location.search).get("domain");
    if (param && param in DOMAIN_METADATA) {
      setInitialDomain(param as ProjectDomainKey);
      setActiveTab("workflow");
    }
  }, []);

  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <DeveloperAppShell title="Workspace Not Found">
        <EmptyState
          icon={FolderKanban}
          title="Project workspace not found"
          description="Select an active project from your Active Projects list."
          action={
            <Button asChild>
              <Link href="/projects">Back to Active Projects</Link>
            </Button>
          }
        />
      </DeveloperAppShell>
    );
  }

  const projectAnnotations = annotations.filter((a) => a.projectId === project.id);
  const projectScope = scopeWatch.filter((s) => s.projectId === project.id);
  const projectThreads = threads.filter((t) => t.projectId === project.id);
  const projectActivity = activityLog.filter((a) => a.projectId === project.id);

  return (
    <DeveloperAppShell
      title={project.title}
      subtitle={`Client: ${project.clientName} (${project.clientCompany}) · ${project.briefVersion}`}
    >
      <div className="space-y-6">
        <Card>
          <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">{project.status}</Badge>
                <Badge variant="outline">{project.currentPhase}</Badge>
                <Badge variant="success">{project.briefVersion}</Badge>
              </div>
              <p className="text-sm text-[var(--br-text-secondary)] max-w-3xl">
                {project.originalClientRequest}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button asChild variant="outline" size="sm">
                <Link href="/team">
                  <Users className="h-3.5 w-3.5" />
                  <span>Manage Team</span>
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/reviews">
                  <Eye className="h-3.5 w-3.5" />
                  <span>Visual Reviews ({projectAnnotations.length})</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="workflow">
              <GitBranch className="mr-1.5 h-3.5 w-3.5" />
              Domain Workflow &amp; Pipeline
            </TabsTrigger>
            <TabsTrigger value="milestones">
              Milestone Board ({project.milestones.length})
            </TabsTrigger>
            <TabsTrigger value="brief">
              Confirmed Brief &amp; Deliverables
            </TabsTrigger>
            <TabsTrigger value="team">
              Team ({project.teamMembers.length})
            </TabsTrigger>
            <TabsTrigger value="scope">
              Scope Watch ({projectScope.length})
            </TabsTrigger>
            <TabsTrigger value="comms">
              Threads &amp; Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="workflow" className="space-y-4">
            <ProjectDomainWorkflowHub
              project={project}
              viewerRole="freelancer"
              initialDomain={initialDomain}
              authorName={profile.fullName || "Specialist"}
              onUpdateStep={(domainKey, stepId, status, progress) =>
                updateDomainStepStatus(project.id, domainKey, stepId, status, progress)
              }
              onAddReview={(domainKey, input) =>
                addDomainReview(project.id, domainKey, input)
              }
              onAddFeedback={(domainKey, input) =>
                addDomainFeedback(project.id, domainKey, input)
              }
              onAddSection={(input) => addDomainSection(project.id, input)}
              onUpdateSection={(domainKey, input) =>
                updateDomainSection(project.id, domainKey, input)
              }
              onRemoveSection={(domainKey) =>
                removeDomainSection(project.id, domainKey)
              }
            />
          </TabsContent>

          <TabsContent value="milestones" className="space-y-4">
            {project.milestones.map((ms, idx) => {
              const prevApproved =
                idx === 0 || project.milestones[idx - 1].status === "Approved";
              const isLocked = !prevApproved && ms.status === "Not started";
              return (
                <MilestoneBoardCard
                  key={ms.id}
                  milestone={ms}
                  isPhaseLocked={isLocked}
                  onToggleDeliverable={(delId) =>
                    toggleMilestoneDeliverable(project.id, ms.id, delId)
                  }
                  onStatusChange={(status) => {
                    updateMilestoneStatus(project.id, ms.id, status);
                    notify({
                      title: `Milestone updated to ${status}`,
                      variant: "success",
                    });
                  }}
                  onOpenPreviewUpload={() => {
                    notify({
                      title: "Opening Reviews & Preview Submission",
                      description: "Upload screenshots or attach preview URLs inside Reviews.",
                    });
                  }}
                />
              );
            })}
          </TabsContent>

          <TabsContent value="brief" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Deliverables Checklist</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2 sm:grid-cols-2 text-xs sm:text-sm">
                {project.deliverablesChecklist.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-[var(--br-text)]">
                    <CheckCircle2 className="h-4 w-4 text-[#5DAA79]" />
                    <span>{d}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-3">
              {project.confirmedBrief.map((item) => (
                <BriefBreakdownCard key={item.id} item={item} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="team" className="grid gap-4 md:grid-cols-2">
            {project.teamMembers.map((m) => (
              <Card key={m.id}>
                <CardContent className="p-4 flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--br-accent-soft)] border border-[var(--br-border)] text-xs font-bold text-[var(--br-accent)]">
                    {getInitials(m.name)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[var(--br-text)]">{m.name}</p>
                      <Badge variant={m.isLead ? "default" : "secondary"}>{m.role}</Badge>
                    </div>
                    <p className="text-xs font-medium text-[var(--br-accent)]">{m.specialty}</p>
                    <p className="text-xs text-[var(--br-text-secondary)] tabular-nums">
                      Phases: {m.assignedPhases.join(", ")} · {m.progressPct}% complete
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="scope" className="space-y-4">
            {projectScope.length === 0 ? (
              <EmptyState
                icon={ShieldAlert}
                title="No scope changes logged"
                description="New client requests on this project are automatically compared against Confirmed quotes."
              />
            ) : (
              projectScope.map((rec) => (
                <ScopeWatchCard
                  key={rec.id}
                  record={rec}
                  onOverride={(cls, reason) =>
                    overrideScopeClassification(rec.id, cls, reason)
                  }
                  onDecideChangeRequest={(dec, reason) =>
                    decideScopeChangeRequest(rec.id, dec, reason)
                  }
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="comms" className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[var(--br-accent)]" />
                  <span>Project Threads ({projectThreads.length})</span>
                </CardTitle>
                <Link href="/messages" className="text-xs font-medium text-[var(--br-accent)] hover:underline">
                  Open Inbox
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {projectThreads.map((t) => (
                  <Link
                    key={t.id}
                    href="/messages"
                    className="block rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5 hover:border-[var(--br-accent)] transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--br-text)]">{t.participantName}</span>
                      <Badge variant="secondary">{t.threadType}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--br-text-secondary)] truncate">
                      {t.messages[t.messages.length - 1]?.content}
                    </p>
                  </Link>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Workspace Activity Log</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {projectActivity.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--br-accent)]">{act.actor}</span>
                      <span className="text-[var(--br-muted)] tabular-nums">{formatRelativeDate(act.timestamp)}</span>
                    </div>
                    <p className="font-medium text-[var(--br-text)]">{act.action}</p>
                    <p className="text-[var(--br-text-secondary)]">{act.detail}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DeveloperAppShell>
  );
}
