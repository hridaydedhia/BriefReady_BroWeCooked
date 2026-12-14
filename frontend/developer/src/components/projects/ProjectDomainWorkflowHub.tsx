"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  GitMerge,
  Layers,
  Layout,
  Megaphone,
  MessageSquarePlus,
  Palette,
  Pencil,
  PenTool,
  Plus,
  Rocket,
  Search,
  Send,
  Server,
  Sliders,
  Sparkles,
  Trash2,
  Video,
  Wrench,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ParticleChart } from "@/components/ui/particle-chart";
import { Pipeline, PipelineNode } from "@/components/ui/pipeline";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useMidnightToast } from "@/components/ui/toast";
import {
  buildParticleChartItemsFromProject,
  computeDomainMetrics,
  detectDomainMismatch,
  detectProjectDiscipline,
  DISCIPLINE_LABELS,
  DOMAIN_COLOR_PALETTE,
  DOMAIN_METADATA,
  DomainIconKey,
  getEffectiveDomainWorkflows,
  getSectionDisplayMeta,
  ProjectDomainInputShape,
  resolveProjectDomainKeys,
} from "@/lib/domainWorkflows";
import { cn, formatRelativeDate } from "@/lib/utils";
import {
  DomainFeedbackItem,
  DomainReviewItem,
  DomainStepStatus,
  DomainWorkflowStep,
  KnownProjectDomainKey,
  ProjectDomainKey,
} from "@/types";

export interface ProjectDomainWorkflowHubProps {
  project: ProjectDomainInputShape;
  viewerRole: "client" | "freelancer";
  initialDomain?: ProjectDomainKey;
  authorName: string;
  onUpdateStep: (
    domainKey: ProjectDomainKey,
    stepId: string,
    status: DomainStepStatus,
    progress: number
  ) => void | Promise<void>;
  onAddReview: (
    domainKey: ProjectDomainKey,
    input: {
      stepId?: string;
      stepTitle?: string;
      title: string;
      summary: string;
      status: DomainReviewItem["status"];
      progressPercent: number;
      previewUrl?: string;
    }
  ) => void | Promise<void>;
  onAddFeedback: (
    domainKey: ProjectDomainKey,
    input: {
      stepId?: string;
      stepTitle?: string;
      comment: string;
      decision: DomainFeedbackItem["decision"];
    }
  ) => void | Promise<void>;
  onAddSection?: (input: {
    key?: ProjectDomainKey;
    label: string;
    tagline: string;
    color: string;
    iconKey?: string;
    stepTitles: string[];
  }) => Promise<ProjectDomainKey> | ProjectDomainKey;
  onUpdateSection?: (
    domainKey: ProjectDomainKey,
    input: {
      label: string;
      tagline: string;
      color: string;
      steps: DomainWorkflowStep[];
    }
  ) => void | Promise<void>;
  onRemoveSection?: (domainKey: ProjectDomainKey) => void | Promise<void>;
}

const ICON_BY_KEY: Record<
  DomainIconKey,
  React.ComponentType<{ className?: string }>
> = {
  layout: Layout,
  server: Server,
  database: Database,
  rocket: Rocket,
  cpu: Cpu,
  book: BookOpen,
  pen: PenTool,
  search: Search,
  check: CheckCircle2,
  send: Send,
  palette: Palette,
  sparkles: Sparkles,
  megaphone: Megaphone,
  chart: BarChart3,
  video: Video,
  sliders: Sliders,
};

const STEP_STATUS_DEFAULT_PROGRESS: Record<DomainStepStatus, number> = {
  pending: 0,
  active: 55,
  in_review: 85,
  blocked: 40,
  completed: 100,
};

const QUICK_PRESET_KEYS: KnownProjectDomainKey[] = [
  "frontend",
  "backend",
  "database",
  "devops",
  "integrations",
  "responsive_qa",
  "research_brief",
  "drafting",
  "seo_formatting",
  "editorial_qa",
  "publishing",
  "visual_design",
];

export function ProjectDomainWorkflowHub({
  project,
  viewerRole,
  initialDomain,
  authorName,
  onUpdateStep,
  onAddReview,
  onAddFeedback,
  onAddSection,
  onUpdateSection,
  onRemoveSection,
}: ProjectDomainWorkflowHubProps) {
  const { notify } = useMidnightToast();

  const discipline = useMemo(() => detectProjectDiscipline(project), [project]);
  const disciplineLabel = DISCIPLINE_LABELS[discipline];
  const domainKeys = useMemo(() => resolveProjectDomainKeys(project), [project]);

  const workflows = useMemo(
    () => getEffectiveDomainWorkflows(project),
    [project]
  );

  const [activeDomain, setActiveDomain] = useState<ProjectDomainKey>(
    initialDomain && domainKeys.includes(initialDomain)
      ? initialDomain
      : domainKeys[0]
  );
  const [selectedStepId, setSelectedStepId] = useState<string>("");
  const [showParticleOverview, setShowParticleOverview] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [stepFilterOnly, setStepFilterOnly] = useState(false);

  // Freelancer Review Draft State
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewSummary, setReviewSummary] = useState("");
  const [reviewStatus, setReviewStatus] =
    useState<DomainReviewItem["status"]>("Ready for Review");
  const [reviewProgress, setReviewProgress] = useState<number>(75);
  const [reviewPreviewUrl, setReviewPreviewUrl] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);

  // Client Feedback Draft State
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackDecision, setFeedbackDecision] =
    useState<DomainFeedbackItem["decision"]>("Comment");
  const [feedbackBusy, setFeedbackBusy] = useState(false);

  // Add / Edit / Remove Section Modal State (Freelancer)
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newSectionPresetKey, setNewSectionPresetKey] = useState<
    ProjectDomainKey | undefined
  >(undefined);
  const [newSectionLabel, setNewSectionLabel] = useState("");
  const [newSectionTagline, setNewSectionTagline] = useState("");
  const [newSectionColor, setNewSectionColor] = useState("#8B9CFF");
  const [newSectionIcon, setNewSectionIcon] = useState<string>("sliders");
  const [newSectionStepsText, setNewSectionStepsText] = useState(
    "Scope & Kickoff\nCore Execution\nReview & QA\nClient Sign-off"
  );

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editLabel, setEditLabel] = useState("");
  const [editTagline, setEditTagline] = useState("");
  const [editColor, setEditColor] = useState("#8B9CFF");
  const [editSteps, setEditSteps] = useState<DomainWorkflowStep[]>([]);

  const [removeModalOpen, setRemoveModalOpen] = useState(false);

  useEffect(() => {
    if (initialDomain && domainKeys.includes(initialDomain)) {
      setActiveDomain(initialDomain);
    } else if (!domainKeys.includes(activeDomain)) {
      setActiveDomain(domainKeys[0]);
    }
  }, [activeDomain, domainKeys, initialDomain]);

  const safeDomain = domainKeys.includes(activeDomain)
    ? activeDomain
    : domainKeys[0];
  const currentWorkflow = workflows[safeDomain];
  const currentMeta = useMemo(
    () => getSectionDisplayMeta(safeDomain, currentWorkflow),
    [safeDomain, currentWorkflow]
  );
  const currentMetrics = useMemo(
    () => computeDomainMetrics(currentWorkflow),
    [currentWorkflow]
  );

  // Keep selectedStepId pointing to a valid step inside safeDomain
  useEffect(() => {
    const exists = currentWorkflow.steps.some((s) => s.id === selectedStepId);
    if (!exists) {
      setSelectedStepId(
        currentMetrics.reachedStep?.id || currentWorkflow.steps[0]?.id || ""
      );
    }
  }, [
    safeDomain,
    currentMetrics.reachedStep?.id,
    currentWorkflow.steps,
    selectedStepId,
  ]);

  const selectedStep =
    currentWorkflow.steps.find((s) => s.id === selectedStepId) ||
    currentMetrics.reachedStep ||
    currentWorkflow.steps[0];

  // Overall progress across this project's relevant sections
  const domainMetricMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof computeDomainMetrics>> = {};
    for (const k of domainKeys) {
      if (workflows[k]) {
        map[k] = computeDomainMetrics(workflows[k]);
      }
    }
    return map;
  }, [domainKeys, workflows]);

  const overallWorkflowPct = Math.round(
    domainKeys.reduce(
      (acc, k) => acc + (domainMetricMap[k]?.progress ?? 0),
      0
    ) / Math.max(1, domainKeys.length)
  );

  const particleItems = useMemo(
    () => buildParticleChartItemsFromProject(project),
    [project]
  );

  // Map domain workflow steps to PipelineNode[]
  const pipelineNodes: PipelineNode[] = useMemo(
    () =>
      currentWorkflow.steps.map((step) => ({
        id: step.id,
        stepNumber: step.stepNumber,
        title: step.title,
        subtitle: step.description,
        status: step.status,
        progress: step.progress,
        owner: step.owner,
        updatedAt: step.updatedAt,
        reviewCount: currentWorkflow.reviews.filter((r) => r.stepId === step.id)
          .length,
        feedbackCount: currentWorkflow.feedbacks.filter(
          (f) => f.stepId === step.id
        ).length,
      })),
    [currentWorkflow]
  );

  // Project-Scoped Cross-Domain Mismatch Detection
  const reviewMismatch = useMemo(
    () =>
      detectDomainMismatch(
        `${reviewTitle} ${reviewSummary}`,
        safeDomain,
        domainKeys,
        workflows
      ),
    [reviewTitle, reviewSummary, safeDomain, domainKeys, workflows]
  );

  const feedbackMismatch = useMemo(
    () => detectDomainMismatch(feedbackComment, safeDomain, domainKeys, workflows),
    [feedbackComment, safeDomain, domainKeys, workflows]
  );

  // Filtered reviews & feedback
  const filteredReviews = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return currentWorkflow.reviews.filter((r) => {
      if (stepFilterOnly && selectedStep && r.stepId !== selectedStep.id) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        (r.stepTitle || "").toLowerCase().includes(q)
      );
    });
  }, [currentWorkflow.reviews, searchTerm, selectedStep, stepFilterOnly]);

  const filteredFeedbacks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return currentWorkflow.feedbacks.filter((f) => {
      if (stepFilterOnly && selectedStep && f.stepId !== selectedStep.id) {
        return false;
      }
      if (!q) return true;
      return (
        f.comment.toLowerCase().includes(q) ||
        (f.stepTitle || "").toLowerCase().includes(q)
      );
    });
  }, [currentWorkflow.feedbacks, searchTerm, selectedStep, stepFilterOnly]);

  // Dependency readiness check scoped to this project's active sections
  const upstreamDeps = currentMeta.dependsOn
    .filter((depKey) => domainKeys.includes(depKey) && domainMetricMap[depKey])
    .map((depKey) => ({
      key: depKey,
      label: getSectionDisplayMeta(depKey, workflows[depKey]).label,
      metrics: domainMetricMap[depKey]!,
    }));

  const availablePresets = QUICK_PRESET_KEYS.filter(
    (k) => !domainKeys.includes(k)
  );

  const openAddSectionModal = () => {
    setNewSectionPresetKey(undefined);
    setNewSectionLabel("");
    setNewSectionTagline("");
    setNewSectionColor("#8B9CFF");
    setNewSectionIcon("sliders");
    setNewSectionStepsText(
      "Scope & Kickoff\nCore Execution\nReview & QA\nClient Sign-off"
    );
    setAddModalOpen(true);
  };

  const applyPresetToAddModal = (presetKey: KnownProjectDomainKey) => {
    const meta = DOMAIN_METADATA[presetKey];
    setNewSectionPresetKey(presetKey);
    setNewSectionLabel(meta.label);
    setNewSectionTagline(meta.tagline);
    setNewSectionColor(meta.color);
    setNewSectionIcon(meta.iconKey);
    setNewSectionStepsText(meta.defaultSteps.map((s) => s.title).join("\n"));
  };

  const handleConfirmAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddSection || !newSectionLabel.trim()) return;
    const stepTitles = newSectionStepsText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    const createdKey = await onAddSection({
      key: newSectionPresetKey,
      label: newSectionLabel.trim(),
      tagline:
        newSectionTagline.trim() ||
        `Custom workflow section for ${newSectionLabel.trim()}`,
      color: newSectionColor,
      iconKey: newSectionIcon,
      stepTitles,
    });
    setAddModalOpen(false);
    setActiveDomain(createdKey);
    notify({
      title: `Added "${newSectionLabel.trim()}" section`,
      description: "Workflow pipeline and live particle tubes updated.",
      variant: "success",
    });
  };

  const openEditSectionModal = () => {
    setEditLabel(currentMeta.label);
    setEditTagline(currentMeta.tagline);
    setEditColor(currentMeta.color);
    setEditSteps(currentWorkflow.steps.map((s) => ({ ...s })));
    setEditModalOpen(true);
  };

  const handleConfirmEditSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateSection || !editLabel.trim()) return;
    await onUpdateSection(safeDomain, {
      label: editLabel.trim(),
      tagline: editTagline.trim(),
      color: editColor,
      steps: editSteps,
    });
    setEditModalOpen(false);
    notify({
      title: `Updated "${editLabel.trim()}" section`,
      description: "Section details and pipeline steps saved.",
      variant: "success",
    });
  };

  const handleConfirmRemoveSection = async () => {
    if (!onRemoveSection || domainKeys.length <= 1) return;
    const removedName = currentMeta.label;
    const fallbackKey = domainKeys.find((k) => k !== safeDomain) || domainKeys[0];
    await onRemoveSection(safeDomain);
    setRemoveModalOpen(false);
    setActiveDomain(fallbackKey);
    notify({
      title: `Removed "${removedName}" section`,
      description: "Project sections and dashboard particle chart updated.",
      variant: "warning",
    });
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewSummary.trim()) return;

    if (reviewMismatch.isMismatch) {
      notify({
        title: `Wrong Section Alert: This is the ${currentMeta.label} section`,
        description: reviewMismatch.message,
        variant: "error",
      });
      return;
    }

    setReviewBusy(true);
    try {
      await onAddReview(safeDomain, {
        stepId: selectedStep?.id,
        stepTitle: selectedStep?.title,
        title: reviewTitle.trim(),
        summary: reviewSummary.trim(),
        status: reviewStatus,
        progressPercent: reviewProgress,
        previewUrl: reviewPreviewUrl.trim() || undefined,
      });
      setReviewTitle("");
      setReviewSummary("");
      setReviewPreviewUrl("");
      notify({
        title: `${currentMeta.label} review posted`,
        description: `Synced to ${selectedStep?.title || currentMeta.label} workflow.`,
        variant: "success",
      });
    } finally {
      setReviewBusy(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackComment.trim()) return;

    if (feedbackMismatch.isMismatch) {
      notify({
        title: `Wrong Section Alert: This is the ${currentMeta.label} section`,
        description: feedbackMismatch.message,
        variant: "error",
      });
      return;
    }

    setFeedbackBusy(true);
    try {
      await onAddFeedback(safeDomain, {
        stepId: selectedStep?.id,
        stepTitle: selectedStep?.title,
        comment: feedbackComment.trim(),
        decision: feedbackDecision,
      });
      setFeedbackComment("");
      notify({
        title: `${currentMeta.label} feedback posted`,
        description: `Decision "${feedbackDecision}" shared with your specialist.`,
        variant: "success",
      });
    } finally {
      setFeedbackBusy(false);
    }
  };

  const gridColsClass =
    domainKeys.length <= 3
      ? "sm:grid-cols-3"
      : domainKeys.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-5";

  return (
    <div className="space-y-5">
      {/* Project-Aware Domain Header + Overall Progress Strip */}
      <Card className="border-[#8B9CFF]/25 bg-gradient-to-br from-[#8B9CFF]/[0.08] via-white/[0.03] to-transparent">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="violet">
                  <Layers className="h-3 w-3" />
                  <span>{disciplineLabel} Workflow</span>
                </Badge>
                <Badge variant="success">
                  {overallWorkflowPct}% Overall Complete
                </Badge>
                <Badge variant="secondary">
                  {domainKeys.length} Section{domainKeys.length > 1 ? "s" : ""}
                </Badge>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#F4F6FC]">
                {disciplineLabel} · Section Pipeline &amp; Reviews
              </h2>
              <p className="text-xs text-[#929DB3]">
                Select any section box below to inspect where progress has reached.{" "}
                {viewerRole === "freelancer"
                  ? "You can add, edit, or remove workflow sections to match your delivery structure."
                  : "Workflow sections are tailored to this project's stack and deliverables."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {viewerRole === "freelancer" && onAddSection && (
                <Button
                  type="button"
                  size="sm"
                  onClick={openAddSectionModal}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Section</span>
                </Button>
              )}
              <Button
                type="button"
                variant="glass"
                size="sm"
                onClick={() => setShowParticleOverview((v) => !v)}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#8B9CFF]" />
                <span>
                  {showParticleOverview
                    ? "Hide Live Particle Tubes"
                    : "Show Live Particle Tubes"}
                </span>
              </Button>
            </div>
          </div>

          {/* Optional Inline Particle Chart Snapshot */}
          {showParticleOverview && (
            <ParticleChart
              items={particleItems}
              height={210}
              activeKey={safeDomain}
              onBarClick={(item) => setActiveDomain(item.key as ProjectDomainKey)}
            />
          )}

          {/* Relevant Domain Box Tabs */}
          <div className={cn("grid gap-3", gridColsClass)}>
            {domainKeys.map((domainKey) => {
              const state = workflows[domainKey];
              const meta = getSectionDisplayMeta(domainKey, state);
              const metrics = domainMetricMap[domainKey]!;
              const Icon = ICON_BY_KEY[meta.iconKey] || Sliders;
              const isActive = safeDomain === domainKey;

              const statusPill =
                metrics.status === "completed"
                  ? { label: "Completed", cls: "text-[#34D399] bg-[#34D399]/15 border-[#34D399]/35" }
                  : metrics.status === "in_review"
                    ? { label: "In Review", cls: "text-[#FBBF24] bg-[#FBBF24]/15 border-[#FBBF24]/35" }
                    : metrics.status === "in_progress"
                      ? { label: "In Progress", cls: "text-[#C7D2FE] bg-[#8B9CFF]/15 border-[#8B9CFF]/40" }
                      : { label: "Queued", cls: "text-[#929DB3] bg-white/[0.05] border-white/[0.1]" };

              return (
                <button
                  key={domainKey}
                  type="button"
                  onClick={() => setActiveDomain(domainKey)}
                  style={{
                    boxShadow: isActive
                      ? `0 0 0 1.5px ${meta.color}, 0 10px 28px rgba(2,6,23,0.45)`
                      : undefined,
                  }}
                  className={cn(
                    "group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all",
                    isActive
                      ? "border-transparent bg-[#131F3A]/95"
                      : "border-white/[0.10] bg-[#0D1425]/70 hover:border-white/[0.24] hover:bg-[#111B30]"
                  )}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.1]"
                        style={{
                          backgroundColor: `${meta.color}22`,
                          color: meta.color,
                        }}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                          statusPill.cls
                        )}
                      >
                        {statusPill.label}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <p className="truncate text-sm font-bold text-[#F4F6FC]">
                          {meta.label}
                        </p>
                        <span
                          className="font-mono text-xs font-bold tabular-nums shrink-0"
                          style={{ color: meta.color }}
                        >
                          {metrics.progress}%
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#929DB3]">
                        Reached: {metrics.reachedStep?.title || "Not started"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(3, metrics.progress)}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-[#929DB3]">
                      <span>
                        {metrics.completedSteps}/{metrics.totalSteps} steps
                      </span>
                      <span>
                        {metrics.reviewCount}R · {metrics.feedbackCount}F
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Project-Tailored Section Handoff Flow Strip */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-[#080D1A]/60 px-3.5 py-2 text-[11px] text-[#929DB3]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#F4F6FC]">
              <GitMerge className="h-3.5 w-3.5 text-[#8B9CFF]" />
              Workflow Flow:
            </span>
            {domainKeys.map((k, i, arr) => {
              const itemMeta = getSectionDisplayMeta(k, workflows[k]);
              return (
                <React.Fragment key={k}>
                  <button
                    type="button"
                    onClick={() => setActiveDomain(k)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-0.5 transition-colors",
                      safeDomain === k
                        ? "bg-white/[0.12] text-[#F4F6FC] font-semibold"
                        : "hover:text-[#F4F6FC]"
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: itemMeta.color }}
                    />
                    <span>
                      {itemMeta.shortLabel} ({domainMetricMap[k]?.progress ?? 0}%)
                    </span>
                  </button>
                  {i < arr.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-[#64748B]" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Active Domain Identification Banner + Freelancer Edit/Remove Controls */}
      <Card className="border-white/[0.12]">
        <CardContent className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  borderColor: `${currentMeta.color}55`,
                  backgroundColor: `${currentMeta.color}1F`,
                  color: "#F4F6FC",
                }}
              >
                {React.createElement(
                  ICON_BY_KEY[currentMeta.iconKey] || Sliders,
                  {
                    className: "h-3.5 w-3.5",
                  }
                )}
                <span>{currentMeta.label} Section</span>
              </span>
              <Badge variant="secondary">
                Reached: Step {currentMetrics.reachedStep?.stepNumber} ·{" "}
                {currentMetrics.reachedStep?.title}
              </Badge>
              {currentMetrics.changesRequestedCount > 0 && (
                <Badge variant="destructive">
                  <AlertTriangle className="h-3 w-3" />
                  <span>
                    {currentMetrics.changesRequestedCount} Change Request
                    {currentMetrics.changesRequestedCount > 1 ? "s" : ""}
                  </span>
                </Badge>
              )}
            </div>
            <p className="text-xs text-[#929DB3]">{currentMeta.tagline}</p>
            {upstreamDeps.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#929DB3]">
                <span>Upstream dependencies:</span>
                {upstreamDeps.map((dep) => (
                  <button
                    key={dep.key}
                    type="button"
                    onClick={() => setActiveDomain(dep.key)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/[0.10] bg-white/[0.04] px-2 py-0.5 hover:border-[#8B9CFF]/50"
                  >
                    <span>{dep.label}:</span>
                    <strong className="text-[#F4F6FC]">
                      {dep.metrics.progress}%
                    </strong>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search, Filter & Freelancer Edit/Remove Section Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-48">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Filter ${currentMeta.shortLabel} notes...`}
                className="h-8 pl-8 text-xs"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant={stepFilterOnly ? "default" : "glass"}
              onClick={() => setStepFilterOnly((v) => !v)}
              className="h-8 text-xs"
            >
              {stepFilterOnly ? "Selected Step" : "Filter Step"}
            </Button>
            {viewerRole === "freelancer" && onUpdateSection && (
              <Button
                type="button"
                size="sm"
                variant="glass"
                onClick={openEditSectionModal}
                className="h-8 text-xs"
              >
                <Pencil className="h-3.5 w-3.5 text-[#8B9CFF]" />
                <span>Edit Section</span>
              </Button>
            )}
            {viewerRole === "freelancer" &&
              onRemoveSection &&
              domainKeys.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  onClick={() => setRemoveModalOpen(true)}
                  className="h-8 text-xs border-[#FB7185]/35 text-[#FB7185] hover:bg-[#FB7185]/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </Button>
              )}
          </div>
        </CardContent>
      </Card>

      {/* Interactive Workflow Pipeline Graph */}
      <Pipeline
        nodes={pipelineNodes}
        selectedNodeId={selectedStep?.id}
        onNodeClick={(node) => setSelectedStepId(node.id)}
        accentColor={currentMeta.color}
        direction="auto"
        autoplay
      />

      {/* Selected Step Action & Progress Inspector */}
      {selectedStep && (
        <Card className="border-white/[0.12] bg-[#0D1425]/80">
          <CardContent className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="violet">
                  Selected Step {selectedStep.stepNumber}
                </Badge>
                <span className="text-sm font-bold text-[#F4F6FC]">
                  {selectedStep.title}
                </span>
                <Badge
                  variant={
                    selectedStep.status === "completed"
                      ? "success"
                      : selectedStep.status === "in_review"
                        ? "warning"
                        : selectedStep.status === "blocked"
                          ? "destructive"
                          : "secondary"
                  }
                >
                  {selectedStep.status.replace("_", " ")} · {selectedStep.progress}%
                </Badge>
              </div>
              <p className="text-xs text-[#929DB3]">{selectedStep.description}</p>
            </div>

            {viewerRole === "freelancer" ? (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="text-[11px] font-medium text-[#929DB3]">
                  Update Step Stage:
                </span>
                {(
                  [
                    { value: "pending", label: "Pending" },
                    { value: "active", label: "In Progress" },
                    { value: "in_review", label: "In Review" },
                    { value: "completed", label: "Completed" },
                  ] as { value: DomainStepStatus; label: string }[]
                ).map((opt) => (
                  <Button
                    key={opt.value}
                    type="button"
                    size="sm"
                    variant={
                      selectedStep.status === opt.value ? "default" : "glass"
                    }
                    className="h-7 px-2.5 text-[11px]"
                    onClick={() => {
                      const nextPct = STEP_STATUS_DEFAULT_PROGRESS[opt.value];
                      void onUpdateStep(
                        safeDomain,
                        selectedStep.id,
                        opt.value,
                        nextPct
                      );
                      notify({
                        title: `${currentMeta.label}: ${selectedStep.title}`,
                        description: `Marked "${opt.label}" (${nextPct}%). Dashboard particle chart updated.`,
                        variant: "success",
                      });
                    }}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-[#929DB3] shrink-0">
                {selectedStep.status === "completed" ? (
                  <span className="inline-flex items-center gap-1.5 text-[#34D399] font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    Step completed by specialist
                  </span>
                ) : selectedStep.status === "in_review" ? (
                  <span className="inline-flex items-center gap-1.5 text-[#FBBF24] font-medium">
                    <Eye className="h-4 w-4" />
                    Ready for your client feedback below
                  </span>
                ) : (
                  <span>
                    Post feedback below for {currentMeta.label} · {selectedStep.title}
                  </span>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Two-Column Collaboration: Freelancer Reviews & Client Feedback */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Freelancer Domain Reviews */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#8B9CFF]" />
                <span>{currentMeta.label} · Freelancer Reviews</span>
              </span>
              <Badge variant="secondary">{filteredReviews.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {viewerRole === "freelancer" && (
              <form
                onSubmit={handleSubmitReview}
                className="rounded-xl border border-white/[0.10] bg-[#080D1A]/65 p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#F4F6FC]">
                    Add {currentMeta.label} Review
                  </p>
                  <Badge variant="violet" className="text-[10px]">
                    Section: {currentMeta.label}
                  </Badge>
                </div>

                {/* Cross-Domain Mismatch Alert */}
                {reviewMismatch.isMismatch && (
                  <Alert variant="destructive" className="py-3">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle className="text-xs font-bold">
                      Alert: This is a {currentMeta.label} section!
                    </AlertTitle>
                    <AlertDescription className="text-xs text-[#F4F6FC]/90 space-y-2">
                      <p>{reviewMismatch.message}</p>
                      {reviewMismatch.detectedDomain && (
                        <Button
                          type="button"
                          size="sm"
                          variant="glass"
                          className="h-7 text-[11px] border-[#FB7185]/40 text-[#F4F6FC]"
                          onClick={() =>
                            setActiveDomain(reviewMismatch.detectedDomain!)
                          }
                        >
                          Switch to {reviewMismatch.detectedLabel} Section (Keep Draft)
                        </Button>
                      )}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-[11px]">Workflow Step</Label>
                    <Select
                      value={selectedStep?.id || ""}
                      onValueChange={setSelectedStepId}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Select step" />
                      </SelectTrigger>
                      <SelectContent>
                        {currentWorkflow.steps.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            Step {s.stepNumber}: {s.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px]">Review Status</Label>
                    <Select
                      value={reviewStatus}
                      onValueChange={(v) =>
                        setReviewStatus(v as DomainReviewItem["status"])
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Ready for Review">
                          Ready for Review
                        </SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px]">Review Title</Label>
                  <Input
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder={`e.g. ${currentMeta.label} milestone review summary...`}
                    className="h-8 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px]">
                    Deliverable &amp; Verification Notes
                  </Label>
                  <Textarea
                    value={reviewSummary}
                    onChange={(e) => setReviewSummary(e.target.value)}
                    rows={3}
                    placeholder={`Describe ${currentMeta.label.toLowerCase()} progress, checks, or links...`}
                    className="text-xs"
                  />
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 items-end">
                  <div className="space-y-1">
                    <Label className="text-[11px]">
                      Step Progress ({reviewProgress}%)
                    </Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={reviewProgress}
                      onChange={(e) =>
                        setReviewProgress(
                          Math.max(0, Math.min(100, Number(e.target.value) || 0))
                        )
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Preview / Doc Link (optional)</Label>
                    <Input
                      value={reviewPreviewUrl}
                      onChange={(e) => setReviewPreviewUrl(e.target.value)}
                      placeholder="https://..."
                      className="h-8 text-xs"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  size="sm"
                  disabled={
                    reviewBusy || !reviewTitle.trim() || !reviewSummary.trim()
                  }
                  className="w-full"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {reviewBusy
                      ? "Posting Review..."
                      : `Post ${currentMeta.label} Review`}
                  </span>
                </Button>
              </form>
            )}

            {/* Existing Reviews List */}
            {filteredReviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.10] bg-white/[0.02] p-5 text-center text-xs text-[#929DB3]">
                No {currentMeta.label.toLowerCase()} reviews posted yet
                {stepFilterOnly ? " for this step" : ""}.
                {viewerRole === "client"
                  ? " When the freelancer logs a review in this section, it will appear here."
                  : ""}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-white/[0.08] bg-[#0D1425]/70 p-3.5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F4F6FC]">
                        {rev.title}
                      </span>
                      <Badge
                        variant={
                          rev.status === "Completed"
                            ? "success"
                            : rev.status === "Ready for Review"
                              ? "warning"
                              : "default"
                        }
                        className="text-[10px]"
                      >
                        {rev.status} · {rev.progressPercent}%
                      </Badge>
                    </div>
                    {rev.stepTitle && (
                      <p className="text-[11px] font-medium text-[#B4C0FF]">
                        Step: {rev.stepTitle}
                      </p>
                    )}
                    <p className="text-xs text-[#929DB3] leading-relaxed">
                      {rev.summary}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-[#64748B]">
                      <span>
                        By {rev.authorName} · {formatRelativeDate(rev.createdAt)}
                      </span>
                      {rev.previewUrl && (
                        <a
                          href={rev.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#8B9CFF] hover:underline"
                        >
                          <span>Inspect Link</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Client Domain Feedback */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <MessageSquarePlus className="h-4 w-4 text-[#A78BFA]" />
                <span>{currentMeta.label} · Client Feedback</span>
              </span>
              <Badge variant="secondary">{filteredFeedbacks.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {viewerRole === "client" && (
              <form
                onSubmit={handleSubmitFeedback}
                className="rounded-xl border border-white/[0.10] bg-[#080D1A]/65 p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#F4F6FC]">
                    Post {currentMeta.label} Feedback ({authorName})
                  </p>
                  <Badge variant="violet" className="text-[10px]">
                    Section: {currentMeta.label}
                  </Badge>
                </div>

                {/* Cross-Domain Mismatch Alert for Client Feedback */}
                {feedbackMismatch.isMismatch && (
                  <Alert variant="destructive" className="py-3">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle className="text-xs font-bold">
                      Alert: This is a {currentMeta.label} section!
                    </AlertTitle>
                    <AlertDescription className="text-xs text-[#F4F6FC]/90 space-y-2">
                      <p>{feedbackMismatch.message}</p>
                      {feedbackMismatch.detectedDomain && (
                        <Button
                          type="button"
                          size="sm"
                          variant="glass"
                          className="h-7 text-[11px] border-[#FB7185]/40 text-[#F4F6FC]"
                          onClick={() =>
                            setActiveDomain(feedbackMismatch.detectedDomain!)
                          }
                        >
                          Switch to {feedbackMismatch.detectedLabel} Section (Keep Draft)
                        </Button>
                      )}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-[11px]">Target Step</Label>
                    <Select
                      value={selectedStep?.id || ""}
                      onValueChange={setSelectedStepId}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Select step" />
                      </SelectTrigger>
                      <SelectContent>
                        {currentWorkflow.steps.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            Step {s.stepNumber}: {s.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px]">Feedback Decision</Label>
                    <Select
                      value={feedbackDecision}
                      onValueChange={(v) =>
                        setFeedbackDecision(v as DomainFeedbackItem["decision"])
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Approved">Approve Step</SelectItem>
                        <SelectItem value="Changes Requested">
                          Request Changes
                        </SelectItem>
                        <SelectItem value="Comment">General Feedback</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px]">Client Feedback</Label>
                  <Textarea
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    rows={3}
                    placeholder={`Share feedback specifically for ${currentMeta.label.toLowerCase()}...`}
                    className="text-xs"
                  />
                </div>

                <Button
                  type="submit"
                  size="sm"
                  disabled={feedbackBusy || !feedbackComment.trim()}
                  className="w-full"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {feedbackBusy
                      ? "Posting Feedback..."
                      : `Post ${currentMeta.label} Feedback`}
                  </span>
                </Button>
              </form>
            )}

            {/* Existing Client Feedback List */}
            {filteredFeedbacks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.10] bg-white/[0.02] p-5 text-center text-xs text-[#929DB3]">
                No client feedback in {currentMeta.label} yet
                {stepFilterOnly ? " for this step" : ""}.
                {viewerRole === "freelancer"
                  ? " Client approvals and change notes for this domain appear here."
                  : ""}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {filteredFeedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-xl border border-white/[0.08] bg-[#0D1425]/70 p-3.5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F4F6FC]">
                        {fb.authorName}
                      </span>
                      <Badge
                        variant={
                          fb.decision === "Approved"
                            ? "success"
                            : fb.decision === "Changes Requested"
                              ? "destructive"
                              : "secondary"
                        }
                        className="text-[10px]"
                      >
                        {fb.decision}
                      </Badge>
                    </div>
                    {fb.stepTitle && (
                      <p className="text-[11px] font-medium text-[#B4C0FF]">
                        Step: {fb.stepTitle}
                      </p>
                    )}
                    <p className="text-xs text-[#929DB3] leading-relaxed">
                      {fb.comment}
                    </p>
                    <p className="text-[10px] text-[#64748B]">
                      {formatRelativeDate(fb.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Section Dialog (Freelancer) */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Workflow Section</DialogTitle>
            <DialogDescription>
              Pick a quick preset or create a custom workflow section for this project. Both your pipeline and dashboard particle chart will update automatically.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmAddSection} className="space-y-4">
            {availablePresets.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-xs">Quick Presets (optional)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {availablePresets.slice(0, 8).map((pk) => {
                    const m = DOMAIN_METADATA[pk];
                    const selected = newSectionPresetKey === pk;
                    return (
                      <button
                        key={pk}
                        type="button"
                        onClick={() => applyPresetToAddModal(pk)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                          selected
                            ? "border-[#8B9CFF] bg-[#8B9CFF]/20 text-[#F4F6FC]"
                            : "border-white/[0.12] bg-white/[0.04] text-[#929DB3] hover:text-[#F4F6FC]"
                        )}
                      >
                        + {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="add-sec-name" className="text-xs">
                Section Name
              </Label>
              <Input
                id="add-sec-name"
                value={newSectionLabel}
                onChange={(e) => {
                  setNewSectionLabel(e.target.value);
                  if (newSectionPresetKey) setNewSectionPresetKey(undefined);
                }}
                placeholder="e.g., Payments & Stripe, Security Audit, Mobile App"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="add-sec-tagline" className="text-xs">
                Section Description
              </Label>
              <Input
                id="add-sec-tagline"
                value={newSectionTagline}
                onChange={(e) => setNewSectionTagline(e.target.value)}
                placeholder="Short summary of what this section covers..."
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Accent Color</Label>
              <div className="flex flex-wrap gap-2">
                {DOMAIN_COLOR_PALETTE.map((swatch) => (
                  <button
                    key={swatch.color}
                    type="button"
                    onClick={() => setNewSectionColor(swatch.color)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-all",
                      newSectionColor === swatch.color
                        ? "border-white text-[#F4F6FC] bg-white/[0.12]"
                        : "border-white/[0.1] text-[#929DB3]"
                    )}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: swatch.color }}
                    />
                    <span>{swatch.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="add-sec-steps" className="text-xs">
                Pipeline Steps (one per line)
              </Label>
              <Textarea
                id="add-sec-steps"
                rows={4}
                value={newSectionStepsText}
                onChange={(e) => setNewSectionStepsText(e.target.value)}
                className="text-xs"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="glass"
                onClick={() => setAddModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!newSectionLabel.trim()}>
                <Plus className="h-4 w-4" />
                <span>Create Section</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Section Dialog (Freelancer) */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit &ldquo;{currentMeta.label}&rdquo; Section</DialogTitle>
            <DialogDescription>
              Rename this section, update its accent color, or add/edit/remove workflow steps.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmEditSection} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-sec-name" className="text-xs">
                Section Name
              </Label>
              <Input
                id="edit-sec-name"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-sec-tagline" className="text-xs">
                Description
              </Label>
              <Input
                id="edit-sec-tagline"
                value={editTagline}
                onChange={(e) => setEditTagline(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Accent Color</Label>
              <div className="flex flex-wrap gap-2">
                {DOMAIN_COLOR_PALETTE.map((swatch) => (
                  <button
                    key={swatch.color}
                    type="button"
                    onClick={() => setEditColor(swatch.color)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-all",
                      editColor === swatch.color
                        ? "border-white text-[#F4F6FC] bg-white/[0.12]"
                        : "border-white/[0.1] text-[#929DB3]"
                    )}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: swatch.color }}
                    />
                    <span>{swatch.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Workflow Steps ({editSteps.length})</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  className="h-7 text-[11px]"
                  onClick={() =>
                    setEditSteps((prev) => [
                      ...prev,
                      {
                        id: `${safeDomain}-step-${Date.now().toString(36)}`,
                        stepNumber: prev.length + 1,
                        title: `Step ${prev.length + 1}`,
                        description: "Complete step deliverables",
                        status: "pending",
                        progress: 0,
                      },
                    ])
                  }
                >
                  <Plus className="h-3 w-3" />
                  <span>Add Step</span>
                </Button>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {editSteps.map((st, idx) => (
                  <div
                    key={st.id}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-2"
                  >
                    <span className="text-[11px] font-mono text-[#929DB3] w-5 text-center shrink-0">
                      {idx + 1}.
                    </span>
                    <Input
                      value={st.title}
                      onChange={(e) =>
                        setEditSteps((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item
                          )
                        )
                      }
                      className="h-8 text-xs flex-1"
                      placeholder="Step title"
                    />
                    {editSteps.length > 1 && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-[#FB7185] hover:bg-[#FB7185]/15 shrink-0"
                        onClick={() =>
                          setEditSteps((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="glass"
                onClick={() => setEditModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!editLabel.trim()}>
                Save Section Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Remove Section Confirmation Dialog (Freelancer) */}
      <Dialog open={removeModalOpen} onOpenChange={setRemoveModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove &ldquo;{currentMeta.label}&rdquo; Section?</DialogTitle>
            <DialogDescription>
              This removes the {currentMeta.label} workflow tab, its steps, and its reviews/feedback from this project and updates the dashboard particle chart. You can always add a new section again later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="glass"
              onClick={() => setRemoveModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmRemoveSection}
              className="bg-[#FB7185] text-[#080D1A] hover:bg-[#FB7185]/90"
            >
              <Trash2 className="h-4 w-4" />
              <span>Remove Section</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
