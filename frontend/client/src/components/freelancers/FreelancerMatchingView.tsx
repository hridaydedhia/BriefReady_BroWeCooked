"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  Globe,
  Linkedin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { ClientAppShell } from "@/components/layout/ClientAppShell";
import { FreelancerCard } from "@/components/freelancers/FreelancerCard";
import { FreelancerComparison } from "@/components/freelancers/FreelancerComparison";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useClientStore } from "@/hooks/useClientStore";
import { useMidnightToast } from "@/components/ui/toast";
import { evaluateAndRankFreelancersForProject } from "@/services/matchingEngine";
import { formatRelativeDate, formatShortDate, getInitials } from "@/lib/utils";
import { FreelancerCandidate } from "@/types";

export function FreelancerMatchingView({ projectId }: { projectId?: string }) {
  const {
    projects,
    freelancers,
    toggleShortlistFreelancer,
    appointFreelancerForProject,
    refreshWorkspace,
  } = useClientStore();
  const { notify } = useMidnightToast();

  const [selectedProjectId, setSelectedProjectId] = useState(
    projectId ||
      projects.find((p) => p.status === "matching")?.id ||
      projects[0]?.id ||
      ""
  );

  useEffect(() => {
    if (projectId) {
      setSelectedProjectId(projectId);
    } else if (!selectedProjectId && projects[0]?.id) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projectId, projects, selectedProjectId]);

  // Refresh registered freelancers when visiting this page
  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  const project =
    projects.find((p) => p.id === (projectId || selectedProjectId)) || projects[0];

  const [activeTab, setActiveTab] = useState<"all" | "shortlisted">("all");
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "approved" | "other">("all");
  const [suitabilityFilter, setSuitabilityFilter] = useState<
    "all" | "strong" | "tailored" | "available"
  >("all");
  const [sortBy, setSortBy] = useState<
    "fit" | "skills" | "experience" | "tailored" | "rate_asc"
  >("fit");
  const [customPrioritySkills, setCustomPrioritySkills] = useState<string[]>([]);
  const [priorityInput, setPriorityInput] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [previewFreelancer, setPreviewFreelancer] =
    useState<FreelancerCandidate | null>(null);

  // Appoint modal state
  const [appointCandidate, setAppointCandidate] =
    useState<FreelancerCandidate | null>(null);
  const [appointTargetProjectId, setAppointTargetProjectId] = useState("");
  const [appointmentNote, setAppointmentNote] = useState("");
  const [submittingAppoint, setSubmittingAppoint] = useState(false);

  const openAppointModal = (candidate: FreelancerCandidate) => {
    setAppointCandidate(candidate);
    setAppointTargetProjectId(project?.id || projects[0]?.id || "");
    setAppointmentNote("");
  };

  // Deep project-requirement analysis + dynamic scoring across all freelancers
  const { analysis: projectAnalysis, candidates: evaluatedFreelancers } = useMemo(
    () =>
      evaluateAndRankFreelancersForProject(
        freelancers,
        project,
        customPrioritySkills
      ),
    [freelancers, project, customPrioritySkills]
  );

  const shortlistedForProject = useMemo(() => {
    if (!project) return [];
    const ids = new Set(project.shortlistedFreelancerIds || []);
    if (project.selectedFreelancerId) {
      ids.add(project.selectedFreelancerId);
    }
    return evaluatedFreelancers.filter((f) => ids.has(f.id));
  }, [project, evaluatedFreelancers]);

  const allSkills = useMemo(() => {
    const set = new Set<string>();
    evaluatedFreelancers.forEach((f) => f.skills.forEach((s) => set.add(s)));
    return Array.from(set).sort();
  }, [evaluatedFreelancers]);

  const sourceList =
    activeTab === "shortlisted" ? shortlistedForProject : evaluatedFreelancers;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = sourceList.filter((f) => {
      const matchesSkill = skillFilter === "all" || f.skills.includes(skillFilter);
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "approved"
            ? f.profileStatus === "approved"
            : f.profileStatus !== "approved";
      const matchesSuitability =
        suitabilityFilter === "all"
          ? true
          : suitabilityFilter === "strong"
            ? f.matchScore >= 80
            : suitabilityFilter === "tailored"
              ? Boolean(f.matchEvaluation?.isFreelancerTailored)
              : f.availabilityStatus === "Available Now" ||
                /available now|immediately/i.test(f.availability);
      const matchesQuery =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.title.toLowerCase().includes(q) ||
        (f.email || "").toLowerCase().includes(q) ||
        f.shortIntro.toLowerCase().includes(q) ||
        f.matchExplanation.toLowerCase().includes(q) ||
        f.skills.some((s) => s.toLowerCase().includes(q));
      return matchesSkill && matchesStatus && matchesSuitability && matchesQuery;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === "skills") {
        return (
          (b.matchEvaluation?.dimensions.skillFit ?? b.matchScore) -
          (a.matchEvaluation?.dimensions.skillFit ?? a.matchScore)
        );
      }
      if (sortBy === "experience") {
        return (b.yearsOfExperience ?? 0) - (a.yearsOfExperience ?? 0);
      }
      if (sortBy === "tailored") {
        const diff =
          Number(Boolean(b.matchEvaluation?.isFreelancerTailored)) -
          Number(Boolean(a.matchEvaluation?.isFreelancerTailored));
        return diff !== 0 ? diff : b.matchScore - a.matchScore;
      }
      if (sortBy === "rate_asc") {
        const ra = a.startingRate ?? Number.MAX_SAFE_INTEGER;
        const rb = b.startingRate ?? Number.MAX_SAFE_INTEGER;
        return ra - rb;
      }
      return b.matchScore - a.matchScore;
    });

    return sorted;
  }, [sourceList, search, skillFilter, statusFilter, suitabilityFilter, sortBy]);

  const comparedCandidates = evaluatedFreelancers.filter((f) =>
    compareIds.includes(f.id)
  );

  const appointedFreelancer = project?.selectedFreelancerId
    ? freelancers.find((f) => f.id === project.selectedFreelancerId)
    : undefined;

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 3
          ? [...prev.slice(1), id]
          : [...prev, id]
    );
  };

  const handleConfirmAppoint = async () => {
    if (!appointCandidate || !appointTargetProjectId) return;
    setSubmittingAppoint(true);
    try {
      await appointFreelancerForProject(
        appointTargetProjectId,
        appointCandidate.id,
        appointmentNote
      );
      const targetProj = projects.find((p) => p.id === appointTargetProjectId);
      notify({
        title: `Appointed ${appointCandidate.name}`,
        description: `Sent "${targetProj?.title || "project"}" to ${appointCandidate.name} for approval. Track status under Specialist Shortlisted.`,
        variant: "success",
      });
      setAppointCandidate(null);
      setActiveTab("shortlisted");
    } catch (err) {
      notify({
        title: "Appointment failed",
        description:
          err instanceof Error ? err.message : "Could not save project appointment",
        variant: "error",
      });
    } finally {
      setSubmittingAppoint(false);
    }
  };

  const appointTargetProject = projects.find((p) => p.id === appointTargetProjectId);

  return (
    <ClientAppShell
      title="Registered Freelancers & Specialist Shortlist"
      subtitle={
        project
          ? `Browse all ${freelancers.length} registered freelancers, inspect full details, and appoint for ${project.title}`
          : `Browse all ${freelancers.length} registered freelancers and inspect their full profiles`
      }
    >
      <div className="space-y-6">
        {/* Top Project Selection & Registered Directory Banner */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[#8B9CFF]/25 bg-[#8B9CFF]/[0.07] p-4">
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#8B9CFF]" />
            <div className="text-xs sm:text-sm">
              <p className="font-semibold text-[#F4F6FC]">
                All Registered Freelancers Directory ({freelancers.length} available)
              </p>
              <p className="text-[#929DB3] mt-0.5">
                Inspect every registered freelancer&apos;s complete profile, skills, portfolio projects, and rates. Shortlist or appoint a specialist to send your project for their approval.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!projectId && projects.length > 0 && (
              <div className="w-full sm:w-64">
                <Select value={project?.id || ""} onValueChange={setSelectedProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target project..." />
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
            )}
            <Button
              type="button"
              variant="glass"
              size="sm"
              onClick={() => void refreshWorkspace()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </Button>
            {projects.length === 0 && (
              <Button asChild size="sm">
                <Link href="/projects/new">
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create Project Brief</span>
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Deep Project-Requirement Skill Analysis & Client Tailoring */}
        {project && projectAnalysis && (
          <Card className="border-[#A78BFA]/25 bg-gradient-to-br from-[#243F9E]/15 via-[#111B30]/75 to-transparent">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-sm sm:text-base flex items-center gap-2">
                  <Target className="h-4 w-4 text-[#A78BFA]" />
                  <span>
                    Project Requirement Intelligence · {project.title}
                  </span>
                </CardTitle>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="violet">{projectAnalysis.complexityTier}</Badge>
                  <Badge variant="secondary">{projectAnalysis.targetIndustry}</Badge>
                  <Badge variant="success">
                    {projectAnalysis.recommendedMinYears}+ yrs recommended
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-[#929DB3] pt-1">
                {projectAnalysis.suitabilitySummary}
              </p>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#929DB3]">
                    Core &amp; Priority Skills Extracted
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {projectAnalysis.mustHaveSkills.map((s) => (
                      <Badge
                        key={s.skill}
                        variant="default"
                        title={s.evidence}
                        className="text-[11px]"
                      >
                        ★ {s.skill}
                      </Badge>
                    ))}
                    {projectAnalysis.preferredSkills.map((s) => (
                      <Badge
                        key={s.skill}
                        variant="secondary"
                        title={s.evidence}
                        className="text-[11px]"
                      >
                        {s.skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#929DB3]">
                    Tailor Matching Criteria (Add Must-Have Skill)
                  </p>
                  <div className="flex gap-2">
                    <Input
                      value={priorityInput}
                      onChange={(e) => setPriorityInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && priorityInput.trim()) {
                          e.preventDefault();
                          const clean = priorityInput.trim();
                          if (!customPrioritySkills.includes(clean)) {
                            setCustomPrioritySkills((prev) => [...prev, clean]);
                          }
                          setPriorityInput("");
                        }
                      }}
                      placeholder="e.g., Stripe, Three.js, FastAPI..."
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="glass"
                      disabled={!priorityInput.trim()}
                      onClick={() => {
                        const clean = priorityInput.trim();
                        if (clean && !customPrioritySkills.includes(clean)) {
                          setCustomPrioritySkills((prev) => [...prev, clean]);
                        }
                        setPriorityInput("");
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </Button>
                  </div>
                  {customPrioritySkills.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {customPrioritySkills.map((sk) => (
                        <Badge key={sk} variant="violet" className="gap-1 text-[10px]">
                          <span>Priority: {sk}</span>
                          <button
                            type="button"
                            aria-label={`Remove priority skill ${sk}`}
                            onClick={() =>
                              setCustomPrioritySkills((prev) =>
                                prev.filter((item) => item !== sk)
                              )
                            }
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {projectAnalysis.complexityDrivers.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-2.5 text-[11px] text-[#929DB3]">
                  <span className="font-medium text-[#B4C0FF]">Complexity drivers:</span>
                  {projectAnalysis.complexityDrivers.map((drv) => (
                    <Badge key={drv} variant="secondary" className="text-[10px]">
                      {drv}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Appointed Specialist Live Status Banner for Selected Project */}
        {project && appointedFreelancer && (
          <Card
            className={
              project.appointmentStatus === "approved"
                ? "border-[#34D399]/45 bg-[#34D399]/[0.07]"
                : project.appointmentStatus === "declined"
                  ? "border-[#FB7185]/45 bg-[#FB7185]/[0.07]"
                  : "border-[#FBBF24]/45 bg-[#FBBF24]/[0.07]"
            }
          >
            <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                {project.appointmentStatus === "approved" ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#34D399]" />
                ) : project.appointmentStatus === "declined" ? (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FB7185]" />
                ) : (
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#FBBF24]" />
                )}
                <div className="space-y-1 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#F4F6FC]">
                      Appointed for &ldquo;{project.title}&rdquo;: {appointedFreelancer.name}
                    </span>
                    <Badge
                      variant={
                        project.appointmentStatus === "approved"
                          ? "success"
                          : project.appointmentStatus === "declined"
                            ? "destructive"
                            : "warning"
                      }
                    >
                      {project.appointmentStatus === "approved"
                        ? "Approved by Freelancer"
                        : project.appointmentStatus === "declined"
                          ? "Declined by Freelancer"
                          : "Awaiting Freelancer Approval"}
                    </Badge>
                  </div>
                  {project.appointmentNote && (
                    <p className="text-xs text-[#929DB3]">
                      Your appointment note: &ldquo;{project.appointmentNote}&rdquo;
                    </p>
                  )}
                  {project.freelancerResponseNote && (
                    <p className="text-xs text-[#F4F6FC]/90">
                      Freelancer response: &ldquo;{project.freelancerResponseNote}&rdquo;
                    </p>
                  )}
                  {project.appointedAt && (
                    <p className="text-[11px] text-[#929DB3]">
                      Appointed {formatRelativeDate(project.appointedAt)}
                      {project.freelancerRespondedAt
                        ? ` · Responded ${formatRelativeDate(project.freelancerRespondedAt)}`
                        : ""}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button asChild size="sm" variant="glass">
                  <Link href={`/client/projects/${project.id}`}>
                    <span>Open Project Workspace</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs: All Registered vs Specialist Shortlisted */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "all" | "shortlisted")}
        >
          <TabsList>
            <TabsTrigger value="all">
              All Registered Freelancers ({freelancers.length})
            </TabsTrigger>
            <TabsTrigger value="shortlisted">
              Specialist Shortlisted ({shortlistedForProject.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Search, Filters & Ranking */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, skill, match explanation, or headline..."
              className="pl-10"
            />
          </div>
          <div>
            <Select value={skillFilter} onValueChange={setSkillFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by skill" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Skills</SelectItem>
                {allSkills.map((skill) => (
                  <SelectItem key={skill} value={skill}>
                    {skill}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select
              value={suitabilityFilter}
              onValueChange={(v) =>
                setSuitabilityFilter(v as typeof suitabilityFilter)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Suitability filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Suitability Levels</SelectItem>
                <SelectItem value="strong">Strong Match (80%+ Fit)</SelectItem>
                <SelectItem value="tailored">Tailored Pitches Only</SelectItem>
                <SelectItem value="available">Available Now</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select
              value={sortBy}
              onValueChange={(v) => setSortBy(v as typeof sortBy)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sort candidates" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fit">Sort: Best Overall Fit</SelectItem>
                <SelectItem value="skills">Sort: Highest Skill Fit</SelectItem>
                <SelectItem value="tailored">Sort: Tailored Pitches First</SelectItem>
                <SelectItem value="experience">Sort: Most Experience</SelectItem>
                <SelectItem value="rate_asc">Sort: Lowest Rate</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Status Quick Chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#929DB3]">Verification:</span>
          {(
            [
              { id: "all", label: "All Statuses" },
              { id: "approved", label: "Verified Only" },
              { id: "other", label: "Newly Registered / Pending" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatusFilter(opt.id)}
              className={`rounded-full border px-3 py-1 transition ${
                statusFilter === opt.id
                  ? "border-[#8B9CFF] bg-[#8B9CFF]/15 text-[#F4F6FC]"
                  : "border-white/10 bg-white/[0.02] text-[#929DB3] hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Side-by-Side Comparison */}
        {comparedCandidates.length > 0 && (
          <FreelancerComparison
            candidates={comparedCandidates}
            onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
            onPreviewProfile={setPreviewFreelancer}
            onSelectSpecialist={openAppointModal}
          />
        )}

        {/* Freelancer Cards */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={activeTab === "shortlisted" ? Bookmark : Users}
            title={
              activeTab === "shortlisted"
                ? "No shortlisted or appointed freelancers for this project yet"
                : freelancers.length === 0
                  ? "No registered freelancers found"
                  : "No matching freelancers"
            }
            description={
              activeTab === "shortlisted"
                ? "Switch to 'All Registered Freelancers' to shortlist or appoint a specialist for this project."
                : freelancers.length === 0
                  ? "Once freelancers register on BriefReady, they will appear here automatically."
                  : "Clear your filters or search query to view all registered freelancers."
            }
            action={
              activeTab === "shortlisted" ? (
                <Button variant="glass" onClick={() => setActiveTab("all")}>
                  Browse All Registered Freelancers
                </Button>
              ) : (
                <Button
                  variant="glass"
                  onClick={() => {
                    setSearch("");
                    setSkillFilter("all");
                    setStatusFilter("all");
                    setSuitabilityFilter("all");
                  }}
                >
                  Reset Filters
                </Button>
              )
            }
          />
        ) : (
          <div className="grid gap-4">
            {filtered.map((candidate) => {
              const isShortlisted = Boolean(
                project?.shortlistedFreelancerIds?.includes(candidate.id) ||
                  project?.selectedFreelancerId === candidate.id
              );
              const isAppointed = project?.selectedFreelancerId === candidate.id;
              return (
                <FreelancerCard
                  key={candidate.id}
                  freelancer={candidate}
                  projectId={project?.id}
                  isShortlisted={isShortlisted}
                  isAppointedForProject={isAppointed}
                  appointmentStatus={
                    isAppointed ? project?.appointmentStatus || "none" : "none"
                  }
                  isCompared={compareIds.includes(candidate.id)}
                  onToggleCompare={toggleCompare}
                  onToggleShortlist={
                    project
                      ? async (c) => {
                          await toggleShortlistFreelancer(project.id, c.id);
                          notify({
                            title: isShortlisted
                              ? `Removed ${c.name} from shortlist`
                              : `Added ${c.name} to Specialist Shortlisted`,
                            description: `Project: ${project.title}`,
                            variant: "success",
                          });
                        }
                      : undefined
                  }
                  onPreviewProfile={setPreviewFreelancer}
                  onSelectSpecialist={openAppointModal}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Full Freelancer Details Dialog */}
      <Dialog
        open={Boolean(previewFreelancer)}
        onOpenChange={(open) => {
          if (!open) setPreviewFreelancer(null);
        }}
      >
        {previewFreelancer && (
          <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-bold text-[#080D1A] ${previewFreelancer.avatarColor}`}
                >
                  {getInitials(previewFreelancer.name)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <DialogTitle>{previewFreelancer.name}</DialogTitle>
                    <Badge variant="violet">
                      <Sparkles className="h-3 w-3" />
                      <span>{previewFreelancer.matchScore}% Fit</span>
                    </Badge>
                    <Badge
                      variant={
                        previewFreelancer.profileStatus === "approved"
                          ? "success"
                          : "secondary"
                      }
                    >
                      <ShieldCheck className="h-3 w-3" />
                      <span>
                        {previewFreelancer.profileStatus === "approved"
                          ? "Verified Specialist"
                          : previewFreelancer.profileStatus === "pending_review"
                            ? "Pending Verification"
                            : "Registered"}
                      </span>
                    </Badge>
                  </div>
                  <DialogDescription className="mt-0.5">
                    {previewFreelancer.title}
                    {previewFreelancer.email ? ` · ${previewFreelancer.email}` : ""} ·{" "}
                    {previewFreelancer.location} ({previewFreelancer.timezone})
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-5 text-sm">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-xs">
                <div>
                  <p className="text-[#929DB3] flex items-center gap-1">
                    <Briefcase className="h-3 w-3 text-[#8B9CFF]" />
                    Experience
                  </p>
                  <p className="mt-1 font-semibold text-[#F4F6FC]">
                    {previewFreelancer.yearsOfExperience ?? 0} years
                  </p>
                </div>
                <div>
                  <p className="text-[#929DB3] flex items-center gap-1">
                    <DollarSign className="h-3 w-3 text-[#34D399]" />
                    Pricing
                  </p>
                  <p className="mt-1 font-semibold text-[#34D399]">
                    {previewFreelancer.startingRate !== null &&
                    previewFreelancer.startingRate !== undefined
                      ? `${previewFreelancer.currency || "USD"} ${previewFreelancer.startingRate} (${previewFreelancer.pricingType || "Hourly"})`
                      : "Flexible"}
                  </p>
                </div>
                <div>
                  <p className="text-[#929DB3]">Completed Projects</p>
                  <p className="mt-1 font-semibold text-[#F4F6FC]">
                    {previewFreelancer.projectsCompleted} ({previewFreelancer.completionRatio}%)
                  </p>
                </div>
                <div>
                  <p className="text-[#929DB3]">Portfolio Items</p>
                  <p className="mt-1 font-semibold text-[#F4F6FC]">
                    {previewFreelancer.portfolioProjects?.length || 0} showcase(s)
                  </p>
                </div>
              </div>

              {/* Project Suitability & Match Analysis */}
              {previewFreelancer.matchEvaluation && (
                <div className="rounded-xl border border-[#8B9CFF]/30 bg-[#8B9CFF]/[0.07] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B4C0FF]">
                      Project Suitability Analysis ({previewFreelancer.matchEvaluation.suitabilityVerdict})
                    </p>
                    <Badge variant="violet">
                      {previewFreelancer.matchScore}% Overall Match
                    </Badge>
                  </div>
                  <p className="text-xs text-[#F4F6FC] leading-relaxed">
                    {previewFreelancer.matchEvaluation.matchExplanation}
                  </p>
                  {previewFreelancer.matchEvaluation.matchHighlights.length > 0 && (
                    <ul className="space-y-1 text-xs text-[#929DB3]">
                      {previewFreelancer.matchEvaluation.matchHighlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Bio & Delivery Approach */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#929DB3]">
                  Professional Bio &amp; Delivery Approach
                </p>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 space-y-2">
                  <p className="text-sm text-[#F4F6FC] leading-relaxed">
                    {previewFreelancer.shortIntro}
                  </p>
                  {previewFreelancer.deliveryApproach && (
                    <p className="text-xs text-[#B4C0FF] border-t border-white/[0.06] pt-2">
                      <strong>Brief Approach:</strong> {previewFreelancer.deliveryApproach}
                    </p>
                  )}
                </div>
              </div>

              {/* Tailored Pitch for Selected Project */}
              {previewFreelancer.matchEvaluation?.tailoredPitch && (
                <div className="rounded-xl border border-[#34D399]/35 bg-[#34D399]/[0.06] p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#34D399]">
                    Freelancer&apos;s Skill-Tailored Pitch for This Project
                  </p>
                  <p className="text-xs text-[#F4F6FC] leading-relaxed">
                    {previewFreelancer.matchEvaluation.tailoredPitch.pitchSummary}
                  </p>
                  {previewFreelancer.matchEvaluation.tailoredPitch.proposedApproach.length > 0 && (
                    <ul className="space-y-1 text-xs text-[#929DB3] pt-1">
                      {previewFreelancer.matchEvaluation.tailoredPitch.proposedApproach.map(
                        (step, idx) => (
                          <li key={idx}>• {step}</li>
                        )
                      )}
                    </ul>
                  )}
                  <p className="text-[11px] text-[#B4C0FF]">
                    Phase 1 Focus:{" "}
                    {previewFreelancer.matchEvaluation.tailoredPitch.firstMilestoneFocus} ·{" "}
                    {previewFreelancer.matchEvaluation.tailoredPitch.estimatedTimeline}
                  </p>
                </div>
              )}

              {/* Skills & Categories */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#929DB3]">
                  Skills, Proficiencies &amp; Verticals
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {previewFreelancer.skillCategories?.map((c) => (
                    <Badge key={c} variant="violet">
                      {c}
                    </Badge>
                  ))}
                  {previewFreelancer.domainIndustries?.map((ind) => (
                    <Badge key={`ind-${ind}`} variant="success">
                      {ind}
                    </Badge>
                  ))}
                  {previewFreelancer.skills.map((s) => {
                    const det = previewFreelancer.skillDetails?.find(
                      (d) => d.name.toLowerCase() === s.toLowerCase()
                    );
                    return (
                      <Badge key={s} variant="secondary">
                        {s}
                        {det?.level ? ` · ${det.level}` : ""}
                        {det?.years ? ` (${det.years}y)` : ""}
                      </Badge>
                    );
                  })}
                  {previewFreelancer.skills.length === 0 &&
                    (previewFreelancer.skillCategories?.length || 0) === 0 && (
                      <span className="text-xs text-[#929DB3]">
                        No specific skill tags listed yet.
                      </span>
                    )}
                </div>
              </div>

              {/* Links & Resume */}
              {(previewFreelancer.githubUrl ||
                previewFreelancer.portfolioUrl ||
                previewFreelancer.linkedinUrl ||
                previewFreelancer.resumeFilename ||
                (previewFreelancer.otherLinks?.length || 0) > 0) && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#929DB3]">
                    Verified Links &amp; Credentials
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {previewFreelancer.githubUrl && (
                      <Button asChild size="sm" variant="glass">
                        <a
                          href={previewFreelancer.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                        </a>
                      </Button>
                    )}
                    {previewFreelancer.portfolioUrl && (
                      <Button asChild size="sm" variant="glass">
                        <a
                          href={previewFreelancer.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          <span>Portfolio</span>
                        </a>
                      </Button>
                    )}
                    {previewFreelancer.linkedinUrl && (
                      <Button asChild size="sm" variant="glass">
                        <a
                          href={previewFreelancer.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Linkedin className="h-3.5 w-3.5" />
                          <span>LinkedIn</span>
                        </a>
                      </Button>
                    )}
                    {previewFreelancer.otherLinks?.map((lnk) => (
                      <Button key={lnk.id} asChild size="sm" variant="glass">
                        <a href={lnk.url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>{lnk.label}</span>
                        </a>
                      </Button>
                    ))}
                    {previewFreelancer.resumeFilename && (
                      <Badge variant="success" className="px-3 py-1">
                        <FileText className="h-3 w-3" />
                        <span>Resume: {previewFreelancer.resumeFilename}</span>
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Past Portfolio Projects */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#929DB3] flex items-center gap-1.5">
                  <FolderGit2 className="h-3.5 w-3.5 text-[#A78BFA]" />
                  <span>
                    Past Project Experience (
                    {previewFreelancer.portfolioProjects?.length || 0})
                  </span>
                </p>
                {!previewFreelancer.portfolioProjects ||
                previewFreelancer.portfolioProjects.length === 0 ? (
                  <p className="text-xs text-[#929DB3]">
                    No portfolio case studies attached yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {previewFreelancer.portfolioProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className="rounded-xl border border-white/[0.08] bg-[#0D1425]/60 p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#F4F6FC]">{proj.title}</p>
                            <p className="text-xs text-[#929DB3]">
                              {proj.role} · {proj.category}
                              {proj.clientOrOrganization
                                ? ` · ${proj.clientOrOrganization}`
                                : ""}
                            </p>
                          </div>
                          <div className="flex gap-2 text-xs">
                            {proj.liveUrl && (
                              <a
                                href={proj.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#8B9CFF] hover:underline"
                              >
                                Live Demo
                              </a>
                            )}
                            {proj.repositoryUrl && (
                              <a
                                href={proj.repositoryUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#A78BFA] hover:underline"
                              >
                                Repository
                              </a>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-[#929DB3] leading-relaxed">
                          {proj.description}
                        </p>
                        {proj.outcomeImpact && (
                          <p className="text-xs font-medium text-[#34D399]">
                            Outcome: {proj.outcomeImpact}
                          </p>
                        )}
                        {proj.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {proj.technologies.map((t) => (
                              <Badge key={t} variant="secondary" className="text-[10px]">
                                {t}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="ghost" onClick={() => setPreviewFreelancer(null)}>
                Close
              </Button>
              {project && (
                <Button
                  type="button"
                  variant="glass"
                  onClick={async () => {
                    await toggleShortlistFreelancer(project.id, previewFreelancer.id);
                    notify({
                      title: "Updated Specialist Shortlisted",
                      description: `${previewFreelancer.name} updated for ${project.title}.`,
                      variant: "success",
                    });
                  }}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>
                    {project.shortlistedFreelancerIds.includes(previewFreelancer.id)
                      ? "Remove from Shortlist"
                      : "Add to Shortlist"}
                  </span>
                </Button>
              )}
              <Button
                onClick={() => {
                  const chosen = previewFreelancer;
                  setPreviewFreelancer(null);
                  openAppointModal(chosen);
                }}
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Appoint {previewFreelancer.name}</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* Appoint Freelancer for Project Modal */}
      <Dialog
        open={Boolean(appointCandidate)}
        onOpenChange={(open) => {
          if (!open) setAppointCandidate(null);
        }}
      >
        {appointCandidate && (
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-[#8B9CFF]" />
                <span>Appoint {appointCandidate.name} for Project</span>
              </DialogTitle>
              <DialogDescription>
                {appointCandidate.name} will be added to Specialist Shortlisted and receive your full project brief to approve or decline.
              </DialogDescription>
            </DialogHeader>

            {projects.length === 0 ? (
              <div className="space-y-3 py-2 text-xs text-[#929DB3]">
                <p>
                  You haven&apos;t created a project brief yet. Create a project brief first so we can send its full requirements to {appointCandidate.name}.
                </p>
                <Button asChild className="w-full">
                  <Link href="/projects/new">Create Project Brief</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#929DB3]">
                    Select Project to Appoint For
                  </label>
                  <Select
                    value={appointTargetProjectId}
                    onValueChange={setAppointTargetProjectId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose project..." />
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

                {appointTargetProject && (
                  <div className="rounded-xl border border-white/[0.08] bg-[#0D1425]/70 p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#F4F6FC]">
                        {appointTargetProject.title}
                      </span>
                      <Badge variant="violet">{appointTargetProject.category}</Badge>
                    </div>
                    <p className="text-[#929DB3] line-clamp-3">
                      {appointTargetProject.summary || appointTargetProject.originalBriefText}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#B4C0FF]">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatShortDate(appointTargetProject.targetStartDate)} →{" "}
                        {formatShortDate(appointTargetProject.targetEndDate)}
                      </span>
                      <span>
                        {appointTargetProject.expectedDeliverables.length} deliverables
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#929DB3]">
                    Message / Appointment Instructions for {appointCandidate.name} (Optional)
                  </label>
                  <Textarea
                    rows={3}
                    value={appointmentNote}
                    onChange={(e) => setAppointmentNote(e.target.value)}
                    placeholder="Share priorities, kickoff expectations, or anything you'd like the freelancer to review before approving..."
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="ghost" onClick={() => setAppointCandidate(null)}>
                Cancel
              </Button>
              {projects.length > 0 && (
                <Button
                  type="button"
                  disabled={!appointTargetProjectId || submittingAppoint}
                  onClick={() => void handleConfirmAppoint()}
                >
                  <UserCheck className="h-4 w-4" />
                  <span>
                    {submittingAppoint
                      ? "Sending Appointment..."
                      : "Appoint & Send for Approval"}
                  </span>
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </ClientAppShell>
  );
}
