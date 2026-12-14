
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  Clock,
  Eye,
  FolderKanban,
  Plus,
  TrendingUp,
} from "lucide-react";

import { ClientAppShell } from "@/components/layout/ClientAppShell";
import { ProgressRing } from "@/components/dashboard/ProgressRing";
import { ParticleChart } from "@/components/ui/particle-chart";
import {
  CustomizeDashboardPanel,
  DashboardWidget,
  WidgetLayoutConfig,
} from "@/components/dashboard/DashboardWidget";
import {
  MilestoneBarChart,
  ProgressTrendLineChart,
  ProjectProgressBarChart,
  StatusDonutChart,
} from "@/components/dashboard/AnalyticsCharts";
import { ProjectStageTimeline } from "@/components/dashboard/ProjectStageTimeline";
import { RecommendedSpecialistsCarousel } from "@/components/dashboard/RecommendedSpecialistsCarousel";
import { StickyNotesBoard } from "@/components/dashboard/StickyNotesBoard";
import { ProjectStatusBadge } from "@/components/shared/ProjectStatusBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { useClientStore } from "@/hooks/useClientStore";
import { formatRelativeDate, getGreeting } from "@/lib/utils";
import {
  buildAggregateParticleItems,
  buildParticleChartItemsFromProject,
} from "@/lib/domainWorkflows";
import {
  buildSharedProgressTrend,
  computeProjectLiveProgress,
  computeTotalLoggedHours,
} from "@/lib/projectMetrics";

// Default dashboard widgets
const DEFAULT_CLIENT_WIDGETS: WidgetLayoutConfig[] = [
  {
    id: "overview",
    title: "Project Overview",
    subtitle: "A quick summary of your portfolio and project activity",
    visible: true,
    span: 2,
  },
  {
    id: "domain-particles",
    title: "Project Workflow Progress (Live Particle Flow)",
    subtitle: "Active project sections tailored to each brief",
    visible: true,
    span: 2,
  },
  {
    id: "timeline",
    title: "Project Stage Timeline",
    subtitle: "Click any stage to jump directly into its workflow",
    visible: true,
    span: 2,
  },
  {
    id: "projects-table",
    title: "Portfolio Overview",
    subtitle: "Project status, next milestone, and workspace access",
    visible: true,
    span: 2,
  },
  {
    id: "freelancer-progress",
    title: "Freelancer Approvals & Live Inputs",
    subtitle: "Appointed specialists, approvals, and submitted progress",
    visible: true,
    span: 2,
  },
  {
    id: "analytics-donut",
    title: "Status Distribution",
    subtitle: "Portfolio breakdown by project stage",
    visible: true,
    span: 1,
  },
  {
    id: "analytics-bars",
    title: "Live Project Progress & Hours",
    subtitle: "Updated as freelancers log progress and deliverables",
    visible: true,
    span: 1,
  },
  {
    id: "analytics-trend",
    title: "Delivery Momentum",
    subtitle: "Progress trajectory across updates and milestones",
    visible: true,
    span: 1,
  },
  {
    id: "analytics-milestones",
    title: "Milestones: Completed vs Pending",
    subtitle: "Across active engagements",
    visible: true,
    span: 1,
  },
  {
    id: "upcoming",
    title: "Recent Activity",
    subtitle: "Clarifications, visual reviews, and project updates",
    visible: true,
    span: 1,
  },
  {
    id: "notes",
    title: "Project Post-it Notes",
    subtitle: "Quick desk reminders saved to your account",
    visible: true,
    span: 1,
  },
  {
    id: "specialists",
    title: "Registered Freelancers",
    subtitle: "Specialists available for inspection and appointment",
    visible: true,
    span: 2,
  },
];

export default function ClientDashboardPage() {
  const router = useRouter();

  const {
    authSession,
    profile,
    projects,
    freelancers,
    notifications,
  } = useClientStore();

  const userKey = (
    authSession?.userId ||
    profile.email ||
    profile.id ||
    "client"
  ).toLowerCase();

  const layoutStorageKey = `briefready_client_layout_v3_${userKey}`;
  const notesStorageKey = `briefready_client_notes_v2_${userKey}`;

  const [widgets, setWidgets] = useState<WidgetLayoutConfig[]>(
    DEFAULT_CLIENT_WIDGETS
  );

  const [loadedLayoutKey, setLoadedLayoutKey] = useState("");
  const [timelineProjectId, setTimelineProjectId] = useState(
    projects[0]?.id || ""
  );
  const [particleProjectId, setParticleProjectId] = useState<string>("all");

  const displayName =
    profile.name?.trim() ||
    authSession?.displayName?.trim() ||
    authSession?.email?.split("@")[0] ||
    "Client";

  // Load saved dashboard layout
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(layoutStorageKey);

      if (saved) {
        const parsed = JSON.parse(saved) as WidgetLayoutConfig[];
        const savedIds = new Set(parsed.map((w) => w.id));

        const missing = DEFAULT_CLIENT_WIDGETS.filter(
          (w) => !savedIds.has(w.id)
        );

        setWidgets(
          missing.length > 0
            ? [parsed[0], ...missing, ...parsed.slice(1)].filter(Boolean)
            : parsed
        );
      } else {
        setWidgets(DEFAULT_CLIENT_WIDGETS);
      }
    } catch {
      setWidgets(DEFAULT_CLIENT_WIDGETS);
    } finally {
      setLoadedLayoutKey(layoutStorageKey);
    }
  }, [layoutStorageKey]);

  // Save dashboard layout
  useEffect(() => {
    if (loadedLayoutKey !== layoutStorageKey) return;

    try {
      window.localStorage.setItem(
        layoutStorageKey,
        JSON.stringify(widgets)
      );
    } catch {
      // Ignore local storage errors
    }
  }, [widgets, layoutStorageKey, loadedLayoutKey]);

  // Project statistics
  const activeProjects = projects.filter(
    (p) => p.status !== "completed"
  );

  const completedProjects = projects.filter(
    (p) => p.status === "completed"
  );

  const awaitingApproval = projects.filter(
    (p) => p.status === "awaiting_approval"
  );

  const pendingClarifications = projects.reduce(
    (sum, p) =>
      sum + p.clarifications.filter((c) => !c.answer).length,
    0
  );

  const totalMilestones = projects.reduce(
    (acc, p) => acc + p.milestones.length,
    0
  );

  const approvedMilestones = projects.reduce(
    (acc, p) =>
      acc + p.milestones.filter((m) => m.status === "Approved").length,
    0
  );

  const overallPct =
    projects.length > 0
      ? Math.round(
          projects.reduce(
            (acc, p) => acc + computeProjectLiveProgress(p),
            0
          ) / projects.length
        )
      : 0;

  const pendingFreelancerApproval = projects.filter(
    (p) =>
      p.appointmentStatus === "pending_freelancer_approval"
  );

  const approvedByFreelancer = projects.filter(
    (p) =>
      p.appointmentStatus === "approved" &&
      p.status !== "completed"
  );

  // Project status chart
  const donutData = [
    {
      name: "Approved & In Progress",
      value:
        approvedByFreelancer.length ||
        projects.filter((p) => p.status === "in_progress").length,
      color: "var(--br-chart-1)",
    },
    {
      name: "Pending Freelancer Approval",
      value: pendingFreelancerApproval.length,
      color: "var(--br-chart-4)",
    },
    {
      name: "In Client Review",
      value: awaitingApproval.length,
      color: "#A78BFA",
    },
    {
      name: "Brief / Matching",
      value: projects.filter(
        (p) =>
          p.appointmentStatus !== "pending_freelancer_approval" &&
          (
            p.status === "matching" ||
            p.status === "brief_analysis" ||
            p.status === "clarification_needed"
          )
      ).length,
      color: "#5A9BE0",
    },
    {
      name: "Completed",
      value: completedProjects.length,
      color: "#5DAA79",
    },
  ];

  const hasDonutValues = donutData.some((d) => d.value > 0);

  // Live project progress and logged hours
  const liveProgressBars = projects.map((p, idx) => ({
    name: p.title.split(" ")[0] || `P${idx + 1}`,
    progress: computeProjectLiveProgress(p),
    hours: computeTotalLoggedHours(p),
  }));

  // Milestone analytics
  const milestoneBarData = projects
    .filter((p) => p.milestones.length > 0)
    .map((p) => ({
      name: p.title.split(" ")[0],
      completed: p.milestones.filter(
        (m) => m.status === "Approved"
      ).length,
      pending: p.milestones.filter(
        (m) => m.status !== "Approved"
      ).length,
    }));

  // Delivery trend
  const trendData = buildSharedProgressTrend(projects);

  // Recent freelancer progress updates
  const recentProgressUpdates = projects
    .flatMap((p) =>
      (p.progressUpdates || []).map((u) => ({
        ...u,
        projectTitle: p.title,
      }))
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

  const timelineProject =
    projects.find((p) => p.id === timelineProjectId) ||
    projects[0];

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  // Dashboard widget controls
  const toggleVisible = (id: string) =>
    setWidgets((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, visible: !w.visible } : w
      )
    );

  const toggleSpan = (id: string) =>
    setWidgets((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, span: w.span === 2 ? 1 : 2 }
          : w
      )
    );

  const moveWidget = (id: string, dir: -1 | 1) => {
    setWidgets((prev) => {
      const idx = prev.findIndex((w) => w.id === id);
      const nextIdx = idx + dir;

      if (
        idx < 0 ||
        nextIdx < 0 ||
        nextIdx >= prev.length
      ) {
        return prev;
      }

      const copy = [...prev];
      const [item] = copy.splice(idx, 1);

      copy.splice(nextIdx, 0, item);

      return copy;
    });
  };

  // Empty chart placeholder
  const renderEmptyChart = (label: string) => (
    <div className="flex h-44 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--br-border-strong)] bg-[var(--br-surface-alt)] px-4 text-center">
      <p className="text-xs font-medium text-[var(--br-text)]">
        {label}
      </p>

      <p className="mt-1 text-[11px] text-[var(--br-text-secondary)]">
        Create a project brief to populate live metrics.
      </p>
    </div>
  );

  // Render individual dashboard widgets
  const renderWidgetBody = (id: string) => {
    switch (id) {
      case "overview":
        return (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5 items-center">
            <div className="flex items-center justify-center rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface)] p-4">
              <ProgressRing
                value={overallPct}
                size={84}
                label="Overall Completion"
                sublabel={`${approvedMilestones}/${totalMilestones} milestones`}
              />
            </div>

            {[
              {
                label: "Active Projects",
                value: activeProjects.length,
                dot: "var(--br-accent)",
                icon: FolderKanban,
                href: "/projects",
              },
              {
                label: "Completed",
                value: completedProjects.length,
                dot: "#34D399",
                icon: CheckCircle2,
                href: "/projects",
              },
              {
                label: "Awaiting Approval",
                value: awaitingApproval.length,
                dot: "#FBBF24",
                icon: Eye,
                href: "/visual-review",
              },
              {
                label: "Clarifications Due",
                value: pendingClarifications,
                dot: "var(--br-accent-2)",
                icon: CircleHelp,
                href: "/clarifications",
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <Link
                  key={stat.label}
                  href={stat.href}
                  style={{
                    borderColor: "var(--br-border)",
                    backgroundColor: "var(--br-surface)",
                  }}
                  className="group rounded-2xl border p-4 transition-all hover:border-[var(--br-accent)] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--br-muted)]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: stat.dot }}
                      />
                      <span>{stat.label}</span>
                    </div>

                    <p className="mt-1.5 text-2xl font-bold text-[var(--br-text)]">
                      {stat.value}
                    </p>
                  </div>

                  <div
                    style={{
                      backgroundColor: "var(--br-accent-soft)",
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--br-accent)] group-hover:scale-105 transition-transform"
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        );

      case "domain-particles": {
        const selectedProj =
          particleProjectId !== "all"
            ? projects.find(
                (p) => p.id === particleProjectId
              )
            : undefined;

        const particleItems = selectedProj
          ? buildParticleChartItemsFromProject(selectedProj)
          : buildAggregateParticleItems(projects);

        const jumpTargetId =
          selectedProj?.id || projects[0]?.id;

        return projects.length === 0 ? (
          renderEmptyChart("No active domain workflows yet")
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--br-muted)]">
                Live domain sand tubes — click any section to open its Pipeline workflow
              </span>

              <div className="w-64">
                <Select
                  value={particleProjectId}
                  onValueChange={setParticleProjectId}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Filter project" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="all">
                      All Projects ({projects.length})
                    </SelectItem>

                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <ParticleChart
              items={particleItems}
              height={230}
              onBarClick={(item) => {
                if (jumpTargetId) {
                  router.push(
                    `/client/projects/${jumpTargetId}?domain=${item.key}`
                  );
                }
              }}
            />
          </div>
        );
      }

      case "timeline":
        return timelineProject ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--br-text-secondary)]">
                Current workflow progression
              </span>

              <div className="w-64">
                <Select
                  value={timelineProject.id}
                  onValueChange={setTimelineProjectId}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <ProjectStageTimeline project={timelineProject} />
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-dashed border-[var(--br-border-strong)] bg-[var(--br-surface-alt)] px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-[var(--br-text)]">
                No active projects yet
              </p>

              <p className="mt-0.5 text-xs text-[var(--br-text-secondary)]">
                Start a guided brief to track requirements, clarifications, specialist matching, and milestone sign-offs.
              </p>
            </div>

            <Button asChild size="sm" className="shrink-0">
              <Link href="/projects/new">
                <Plus className="h-3.5 w-3.5" />
                <span>Create First Project</span>
              </Link>
            </Button>
          </div>
        );

      case "freelancer-progress": {
        const appointedProjects = projects.filter(
          (p) => Boolean(p.selectedFreelancerId)
        );

        if (appointedProjects.length === 0) {
          return (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-dashed border-[var(--br-border)] bg-[var(--br-surface)] p-5">
              <div>
                <p className="text-sm font-semibold text-[var(--br-text)]">
                  No freelancer appointed yet
                </p>

                <p className="mt-1 text-xs text-[var(--br-muted)]">
                  Browse all registered freelancers, appoint one on your project details, and track their approval and live progress here.
                </p>
              </div>

              <Button
                asChild
                size="sm"
                variant="glass"
                className="shrink-0"
              >
                <Link href="/freelancers">
                  Browse Registered Freelancers
                </Link>
              </Button>
            </div>
          );
        }

        return (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              {appointedProjects.map((p) => {
                const specialist = freelancers.find(
                  (f) => f.id === p.selectedFreelancerId
                );

                const specName =
                  specialist?.name ||
                  p.teamRoster[0]?.name ||
                  "Appointed Freelancer";

                const pct = computeProjectLiveProgress(p);

                return (
                  <Link
                    key={p.id}
                    href={`/client/projects/${p.id}`}
                    style={{
                      borderColor: "var(--br-border)",
                      backgroundColor: "var(--br-surface)",
                    }}
                    className="rounded-2xl border p-4 transition-all hover:border-[var(--br-accent)] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--br-text)]">
                          {p.title}
                        </p>

                        <p className="text-xs text-[var(--br-muted)]">
                          Freelancer:{" "}
                          <span className="text-[var(--br-text)] font-medium">
                            {specName}
                          </span>
                        </p>
                      </div>

                      <Badge
                        variant={
                          p.appointmentStatus === "approved"
                            ? "success"
                            : p.appointmentStatus === "declined"
                              ? "destructive"
                              : "warning"
                        }
                        className="shrink-0"
                      >
                        {p.appointmentStatus === "approved"
                          ? "Approved"
                          : p.appointmentStatus === "declined"
                            ? "Declined"
                            : "Awaiting Approval"}
                      </Badge>
                    </div>

                    {p.freelancerResponseNote && (
                      <p className="line-clamp-1 text-xs text-[var(--br-muted)]">
                        &ldquo;{p.freelancerResponseNote}&rdquo;
                      </p>
                    )}

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-[var(--br-muted)] inline-flex items-center gap-1">
                        {p.appointmentStatus === "approved" ? (
                          <TrendingUp className="h-3.5 w-3.5 text-[#34D399]" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-[#FBBF24]" />
                        )}

                        {(p.progressUpdates || []).length} progress updates ·{" "}
                        {computeTotalLoggedHours(p)}h logged
                      </span>

                      <span className="font-semibold text-[var(--br-text)]">
                        {pct}%
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {recentProgressUpdates.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--br-muted)]">
                  Latest Freelancer Progress &amp; Inputs
                </p>

                <div className="space-y-2">
                  {recentProgressUpdates.slice(0, 3).map((upd) => (
                    <Link
                      key={upd.id}
                      href={`/client/projects/${upd.projectId}`}
                      style={{
                        borderColor: "var(--br-border)",
                        backgroundColor: "var(--br-surface)",
                      }}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 hover:border-[var(--br-accent)] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--br-text)] truncate">
                          {upd.freelancerName} · {upd.projectTitle} ({upd.progressPercent}%)
                        </p>

                        <p className="text-[11px] text-[var(--br-muted)] line-clamp-1">
                          {upd.summary}
                          {upd.clientInputNeeded
                            ? ` · Needs input: ${upd.clientInputNeeded}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 text-[11px]">
                        <Badge variant="violet">
                          {upd.health}
                        </Badge>

                        <span className="text-[var(--br-muted)]">
                          {formatRelativeDate(upd.createdAt)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      case "projects-table":
        return projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--br-border-strong)] bg-[var(--br-surface-alt)] px-4 py-8 text-center">
            <FolderKanban className="h-5 w-5 text-[var(--br-muted)] mb-2" />

            <p className="text-xs font-medium text-[var(--br-text)]">
              No projects created yet
            </p>

            <p className="mt-1 text-[11px] text-[var(--br-text-secondary)]">
              Your structured briefs and active engagements will appear in this table.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Milestones</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {projects.slice(0, 6).map((project) => {
                const approved = project.milestones.filter(
                  (m) => m.status === "Approved"
                ).length;

                const nextMs = project.milestones.find(
                  (m) => m.status !== "Approved"
                );

                return (
                  <TableRow key={project.id}>
                    <TableCell>
                      <div className="min-w-0">
                        <Link
                          href={`/projects/${project.id}`}
                          className="font-semibold text-[var(--br-text)] hover:text-[var(--br-accent)] transition-colors"
                        >
                          {project.title}
                        </Link>

                        <p className="text-xs text-[var(--br-text-secondary)] truncate max-w-xs">
                          {project.category}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell>
                      <ProjectStatusBadge status={project.status} />
                    </TableCell>

                    <TableCell className="text-xs text-[var(--br-text-secondary)] tabular-nums">
                      {project.milestones.length > 0 ? (
                        <div>
                          <span className="font-medium text-[var(--br-text)]">
                            {approved}/{project.milestones.length} approved
                          </span>

                          {nextMs && (
                            <p className="text-[11px] text-[var(--br-muted)] truncate max-w-[180px]">
                              Next: {nextMs.title}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span>Brief phase</span>
                      )}
                    </TableCell>

                    <TableCell className="text-xs text-[var(--br-text-secondary)] tabular-nums">
                      {formatRelativeDate(project.updatedAt)}
                    </TableCell>

                    <TableCell className="text-right">
                      <Link
                        href={`/projects/${project.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--br-accent)] hover:underline"
                      >
                        <span>Open</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        );

      case "analytics-donut":
        return hasDonutValues ? (
          <StatusDonutChart data={donutData} />
        ) : (
          renderEmptyChart("No project status data yet")
        );

      case "analytics-bars":
        return liveProgressBars.length > 0 ? (
          <ProjectProgressBarChart data={liveProgressBars} />
        ) : (
          renderEmptyChart("No active progress logged yet")
        );

      case "analytics-trend":
        return trendData.length > 0 ? (
          <ProgressTrendLineChart data={trendData} />
        ) : (
          renderEmptyChart("No delivery progress recorded yet")
        );

      case "analytics-milestones":
        return milestoneBarData.length > 0 ? (
          <MilestoneBarChart data={milestoneBarData} />
        ) : (
          renderEmptyChart("No milestones created yet")
        );

      case "upcoming":
        return notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--br-border-strong)] bg-[var(--br-surface-alt)] px-4 py-8 text-center">
            <Bell className="h-5 w-5 text-[var(--br-muted)] mb-2" />

            <p className="text-xs font-medium text-[var(--br-text)]">
              No recent activity
            </p>

            <p className="mt-1 text-[11px] text-[var(--br-text-secondary)]">
              Updates appear here when briefs, milestones, or reviews change.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--br-border)] rounded-lg border border-[var(--br-border)] bg-[var(--br-surface)]">
            {notifications.slice(0, 5).map((item) => (
              <Link
                key={item.id}
                href={item.actionHref}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-[var(--br-surface-alt)]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor: item.read
                        ? "var(--br-muted)"
                        : "var(--br-accent)",
                    }}
                  />

                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[var(--br-text)]">
                      {item.title}
                    </p>

                    <p className="truncate text-[11px] text-[var(--br-text-secondary)]">
                      {item.projectTitle || "Workspace"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-[var(--br-muted)] tabular-nums">
                  <span>{formatRelativeDate(item.timestamp)}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                </div>
              </Link>
            ))}
          </div>
        );

      case "notes":
        return (
          <StickyNotesBoard
            storageKey={notesStorageKey}
            userId={authSession?.userId}
          />
        );

      case "specialists":
        return (
          <RecommendedSpecialistsCarousel
            freelancers={freelancers}
            activeProject={
              projects.find(
                (p) => p.id === timelineProjectId
              ) || projects[0]
            }
          />
        );

      default:
        return null;
    }
  };

  const visibleWidgets = widgets.filter((w) => w.visible);

  return (
    <ClientAppShell>
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.14 }}
        className="space-y-5"
      >
        {/* Executive Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--br-border)] pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--br-text)]">
              {getGreeting()}, {displayName}
            </h1>

            <p className="mt-0.5 text-xs text-[var(--br-text-secondary)] flex flex-wrap items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-[var(--br-accent)]" />

              <span>{todayFormatted}</span>

              {profile.company && (
                <>
                  <span>·</span>
                  <span>{profile.company}</span>
                </>
              )}

              <span>·</span>
              <span>Client Executive Overview</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CustomizeDashboardPanel
              widgets={widgets}
              onToggleVisible={toggleVisible}
              onToggleSpan={toggleSpan}
              onMove={moveWidget}
              onResetDefault={() =>
                setWidgets(DEFAULT_CLIENT_WIDGETS)
              }
            />

            <Button asChild size="sm">
              <Link href="/projects/new">
                <Plus className="h-3.5 w-3.5" />
                <span>Create Project</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Compact Executive KPI Bar */}
        <section
          aria-label="Key project metrics"
          className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] shadow-exec"
        >
          <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[var(--br-border)]">
            <div className="col-span-2 lg:col-span-1 flex items-center gap-3.5 px-5 py-4">
              <ProgressRing
                value={overallPct}
                size={52}
                strokeWidth={5}
                color="#3478C8"
              />

              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--br-text-secondary)]">
                  Completion
                </p>

                <p className="text-xs font-semibold text-[var(--br-text)] tabular-nums mt-0.5">
                  {approvedMilestones}/{totalMilestones} milestones
                </p>
              </div>
            </div>

            {[
              {
                label: "Active Projects",
                value: activeProjects.length,
                helper: "Currently moving",
                icon: FolderKanban,
                tone: "text-[#3478C8]",
                href: "/projects",
              },
              {
                label: "Completed",
                value: completedProjects.length,
                helper: "Signed off",
                icon: CheckCircle2,
                tone: "text-[#5DAA79]",
                href: "/projects",
              },
              {
                label: "Awaiting Approval",
                value: awaitingApproval.length,
                helper: "Visual review queue",
                icon: Eye,
                tone: "text-[#E7AD42]",
                href: "/visual-review",
              },
              {
                label: "Clarifications Due",
                value: pendingClarifications,
                helper: "Open questions",
                icon: CircleHelp,
                tone: "text-[#49A8CF]",
                href: "/clarifications",
              },
            ].map((kpi) => {
              const Icon = kpi.icon;

              return (
                <Link
                  key={kpi.label}
                  href={kpi.href}
                  className="group flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-[var(--br-surface-alt)]"
                >
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--br-text-secondary)]">
                      {kpi.label}
                    </p>

                    <p className="mt-1 text-2xl font-bold text-[var(--br-text)] tabular-nums">
                      {kpi.value}
                    </p>

                    <p className="text-[11px] text-[var(--br-muted)]">
                      {kpi.helper}
                    </p>
                  </div>

                  <Icon
                    className={`h-5 w-5 shrink-0 ${kpi.tone} opacity-85 group-hover:opacity-100`}
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Main Workspace Sections */}
        <div className="grid gap-5 lg:grid-cols-2">
          {visibleWidgets.map((cfg, idx) => (
            <DashboardWidget
              key={cfg.id}
              config={cfg}
              onToggleSpan={toggleSpan}
              onMove={moveWidget}
              onHide={toggleVisible}
              canMoveUp={idx > 0}
              canMoveDown={idx < visibleWidgets.length - 1}
            >
              {renderWidgetBody(cfg.id)}
            </DashboardWidget>
          ))}
        </div>
      </motion.div>
    </ClientAppShell>
  );
}
