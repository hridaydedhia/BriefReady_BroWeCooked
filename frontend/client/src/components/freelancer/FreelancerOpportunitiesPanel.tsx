"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FolderGit2,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabaseGetAccessToken } from "@/services/supabaseClient";
import { useMidnightToast } from "@/components/ui/toast";
import { formatShortDate } from "@/lib/utils";
import type {
  FreelancerCandidate,
  FreelancerProjectPitch,
  Project,
  ProjectMatchEvaluation,
  ProjectSkillAnalysis,
} from "@/types";

interface OpportunityItem {
  project: Project;
  analysis: ProjectSkillAnalysis;
  evaluation: ProjectMatchEvaluation;
  isShortlisted: boolean;
  existingPitch?: FreelancerProjectPitch;
}

export function FreelancerOpportunitiesPanel() {
  const { notify } = useMidnightToast();
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [candidate, setCandidate] = useState<FreelancerCandidate | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Tailoring modal state
  const [activeOpp, setActiveOpp] = useState<OpportunityItem | null>(null);
  const [pitchSummary, setPitchSummary] = useState("");
  const [highlightedSkills, setHighlightedSkills] = useState<string[]>([]);
  const [relevantPortfolioIds, setRelevantPortfolioIds] = useState<string[]>([]);
  const [approachText, setApproachText] = useState("");
  const [estimatedTimeline, setEstimatedTimeline] = useState("");
  const [firstMilestoneFocus, setFirstMilestoneFocus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await supabaseGetAccessToken();
      if (!token) {
        setOpportunities([]);
        setLoading(false);
        return;
      }
      const res = await fetch("/api/freelancer/opportunities", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || "Unable to fetch matching project briefs");
      }
      const data = (await res.json()) as {
        opportunities?: OpportunityItem[];
        candidateProfile?: FreelancerCandidate;
      };
      setOpportunities(data.opportunities || []);
      setCandidate(data.candidateProfile || null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load matching briefs"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOpportunities();
  }, [loadOpportunities]);

  const openTailorModal = (opp: OpportunityItem) => {
    setActiveOpp(opp);
    if (opp.existingPitch) {
      setPitchSummary(opp.existingPitch.pitchSummary);
      setHighlightedSkills(opp.existingPitch.highlightedSkills);
      setRelevantPortfolioIds(opp.existingPitch.relevantPortfolioIds);
      setApproachText(opp.existingPitch.proposedApproach.join("\n"));
      setEstimatedTimeline(opp.existingPitch.estimatedTimeline);
      setFirstMilestoneFocus(opp.existingPitch.firstMilestoneFocus);
    } else {
      const matched = opp.evaluation.matchedSkills.map((m) => m.skill);
      setHighlightedSkills(
        matched.length > 0 ? matched : (candidate?.skills || []).slice(0, 4)
      );
      setRelevantPortfolioIds(
        opp.evaluation.relevantPortfolioProjects.map((p) => p.id)
      );
      setPitchSummary(
        `I specialize in ${
          matched.slice(0, 3).join(", ") || opp.analysis.targetIndustry
        } and can structure ${opp.project.title} around your confirmed deliverables with weekly milestone previews.`
      );
      setApproachText(
        [
          "Confirm core requirements and architecture boundaries in Phase 1",
          ...(opp.project.expectedDeliverables.slice(0, 2).map((d) => `Deliver ${d}`)),
        ].join("\n")
      );
      setEstimatedTimeline("3–4 weeks across gated milestones");
      setFirstMilestoneFocus(
        opp.project.expectedDeliverables[0] ||
          "Core architecture & interactive Phase 1 prototype"
      );
    }
  };

  const toggleSkill = (skill: string) => {
    setHighlightedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const togglePortfolio = (id: string) => {
    setRelevantPortfolioIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmitPitch = async () => {
    if (!activeOpp) return;
    if (pitchSummary.trim().length < 15) {
      notify({
        title: "Pitch summary too short",
        description: "Write at least 15 characters explaining how your skills fit this brief.",
        variant: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const token = await supabaseGetAccessToken();
      if (!token) throw new Error("Sign in required");

      const proposedApproach = approachText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const res = await fetch("/api/freelancer/opportunities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectId: activeOpp.project.id,
          pitchSummary: pitchSummary.trim(),
          highlightedSkills,
          relevantPortfolioIds,
          proposedApproach,
          estimatedTimeline: estimatedTimeline.trim(),
          firstMilestoneFocus: firstMilestoneFocus.trim(),
        }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || "Failed to submit tailored pitch");
      }

      notify({
        title: "Tailored pitch submitted!",
        description: `Your skill alignment for "${activeOpp.project.title}" is now visible to the client.`,
        variant: "success",
      });
      setActiveOpp(null);
      await loadOpportunities();
    } catch (err) {
      notify({
        title: "Submission failed",
        description: err instanceof Error ? err.message : "Could not save pitch",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8B9CFF]/25 bg-[#8B9CFF]/[0.06] p-4">
        <div className="space-y-0.5">
          <p className="text-xs sm:text-sm font-semibold text-[#F4F6FC] flex items-center gap-2">
            <Target className="h-4 w-4 text-[#8B9CFF]" />
            <span>Skill-Matched Open Client Briefs ({opportunities.length})</span>
          </p>
          <p className="text-xs text-[#929DB3]">
            Review open project requirements scored against your skills and submit a skill-tailored pitch so clients can evaluate your suitability.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="glass">
            <Link href="/freelancer/onboarding">Update My Skills</Link>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="glass"
            onClick={() => void loadOpportunities()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {loading ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-2 p-8 text-xs text-[#929DB3]">
            <Loader2 className="h-4 w-4 animate-spin text-[#8B9CFF]" />
            <span>Analyzing open client briefs against your skills...</span>
          </CardContent>
        </Card>
      ) : error ? (
        <Card className="border-[#FB7185]/40 bg-[#FB7185]/10">
          <CardContent className="p-4 text-xs text-[#FB7185]">{error}</CardContent>
        </Card>
      ) : opportunities.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-xs text-[#929DB3]">
            No open matching briefs right now. Keep your skills and portfolio up to date so clients find you immediately.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {opportunities.map((opp) => {
            const { project, analysis, evaluation, isShortlisted, existingPitch } = opp;
            return (
              <Card
                key={project.id}
                className={
                  existingPitch
                    ? "border-[#34D399]/40 bg-[#34D399]/[0.04]"
                    : isShortlisted
                      ? "border-[#8B9CFF]/45 bg-[#8B9CFF]/[0.05]"
                      : undefined
                }
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="violet">
                          <Sparkles className="h-3 w-3" />
                          <span>{evaluation.overallScore}% Skill Fit</span>
                        </Badge>
                        <Badge variant="secondary">{analysis.complexityTier}</Badge>
                        {isShortlisted && <Badge variant="default">Shortlisted</Badge>}
                        {existingPitch && (
                          <Badge variant="success">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Pitch Submitted</span>
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base truncate">{project.title}</CardTitle>
                      <p className="text-[11px] text-[#929DB3]">
                        {analysis.targetIndustry} · {formatShortDate(project.targetStartDate)} →{" "}
                        {formatShortDate(project.targetEndDate)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3.5 text-xs">
                  <p className="text-[#929DB3] line-clamp-2 leading-relaxed">
                    {project.summary || project.originalBriefText}
                  </p>

                  {/* Matched vs Gap Skills */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[#F4F6FC]">
                      Requirement Alignment ({evaluation.dimensions.skillFit}% skill score)
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {evaluation.matchedSkills.map((m) => (
                        <Badge key={m.skill} variant="success" className="text-[10px]">
                          ✓ {m.skill}
                        </Badge>
                      ))}
                      {evaluation.missingSkills.slice(0, 3).map((m) => (
                        <Badge key={m.skill} variant="secondary" className="text-[10px] opacity-75">
                          + Need: {m.skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <p className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 text-[11px] text-[#B4C0FF]">
                    {evaluation.matchExplanation}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-[#929DB3]">
                      {analysis.recommendedMinYears}+ yrs recommended
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant={existingPitch ? "glass" : "default"}
                      onClick={() => openTailorModal(opp)}
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {existingPitch ? "Edit Tailored Pitch" : "Tailor Pitch to Brief"}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Tailor Pitch Dialog */}
      <Dialog
        open={Boolean(activeOpp)}
        onOpenChange={(open) => {
          if (!open) setActiveOpp(null);
        }}
      >
        {activeOpp && (
          <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#8B9CFF]" />
                <span>Tailor Your Skills to &ldquo;{activeOpp.project.title}&rdquo;</span>
              </DialogTitle>
              <DialogDescription>
                Spotlight the exact skills and past projects that prove you are the right specialist for this brief.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-xs">
              {/* Project demands summary */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 space-y-1.5">
                <p className="font-semibold text-[#F4F6FC]">
                  Project Requirement Summary ({activeOpp.analysis.complexityTier})
                </p>
                <p className="text-[#929DB3]">{activeOpp.analysis.suitabilitySummary}</p>
              </div>

              {/* Select skills to spotlight */}
              <div className="space-y-2">
                <Label>Skills to Highlight for This Brief</Label>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(
                    new Set([
                      ...(candidate?.skills || []),
                      ...activeOpp.evaluation.matchedSkills.map((m) => m.skill),
                    ])
                  ).map((skill) => {
                    const selected = highlightedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                          selected
                            ? "border-[#8B9CFF] bg-[#8B9CFF]/20 text-[#F4F6FC]"
                            : "border-white/10 bg-white/[0.02] text-[#929DB3] hover:text-white"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Select relevant portfolio case studies */}
              {(candidate?.portfolioProjects?.length || 0) > 0 && (
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5">
                    <FolderGit2 className="h-3.5 w-3.5 text-[#A78BFA]" />
                    <span>Attach Relevant Portfolio Proof</span>
                  </Label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {candidate?.portfolioProjects?.map((p) => {
                      const chosen = relevantPortfolioIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => togglePortfolio(p.id)}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            chosen
                              ? "border-[#34D399]/60 bg-[#34D399]/10 text-[#F4F6FC]"
                              : "border-white/10 bg-white/[0.02] text-[#929DB3] hover:border-white/25"
                          }`}
                        >
                          <p className="font-semibold truncate">{p.title}</p>
                          <p className="text-[10px] opacity-80 truncate">
                            {p.technologies.slice(0, 4).join(" · ")}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="tailor-summary">Tailored Pitch Summary *</Label>
                <Textarea
                  id="tailor-summary"
                  rows={3}
                  value={pitchSummary}
                  onChange={(e) => setPitchSummary(e.target.value)}
                  placeholder="Explain directly how your skills and past work map to this client's requirements..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tailor-approach">Proposed Execution Steps (1 per line)</Label>
                <Textarea
                  id="tailor-approach"
                  rows={3}
                  value={approachText}
                  onChange={(e) => setApproachText(e.target.value)}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="tailor-milestone">Phase 1 Focus</Label>
                  <Input
                    id="tailor-milestone"
                    value={firstMilestoneFocus}
                    onChange={(e) => setFirstMilestoneFocus(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tailor-timeline">Estimated Timeline</Label>
                  <Input
                    id="tailor-timeline"
                    value={estimatedTimeline}
                    onChange={(e) => setEstimatedTimeline(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="ghost" onClick={() => setActiveOpp(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmitPitch()}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{submitting ? "Submitting..." : "Submit Tailored Pitch"}</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
