"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  FileText,
  FolderGit2,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AppointmentStatus, FreelancerCandidate } from "@/types";
import { cn, getInitials } from "@/lib/utils";

interface FreelancerCardProps {
  freelancer: FreelancerCandidate;
  projectId?: string;
  isShortlisted?: boolean;
  isAppointedForProject?: boolean;
  appointmentStatus?: AppointmentStatus;
  isCompared: boolean;
  onToggleCompare: (id: string) => void;
  onToggleShortlist?: (freelancer: FreelancerCandidate) => void;
  onPreviewProfile: (freelancer: FreelancerCandidate) => void;
  onSelectSpecialist: (freelancer: FreelancerCandidate) => void;
}

export function FreelancerCard({
  freelancer,
  projectId,
  isShortlisted,
  isAppointedForProject,
  appointmentStatus = "none",
  isCompared,
  onToggleCompare,
  onToggleShortlist,
  onPreviewProfile,
  onSelectSpecialist,
}: FreelancerCardProps) {
  const isApprovedByFreelancer =
    isAppointedForProject && appointmentStatus === "approved";
  const isPendingApproval =
    isAppointedForProject && appointmentStatus === "pending_freelancer_approval";
  const isDeclined = isAppointedForProject && appointmentStatus === "declined";

  const evaluation = freelancer.matchEvaluation;
  const portfolioCount = freelancer.portfolioProjects?.length || 0;
  const rateLabel =
    freelancer.startingRate !== null && freelancer.startingRate !== undefined
      ? `${freelancer.currency || "USD"} ${freelancer.startingRate} · ${freelancer.pricingType || "Hourly"}`
      : "Flexible Rate";

  const statusBadge =
    freelancer.profileStatus === "approved" ? (
      <Badge variant="success">
        <ShieldCheck className="h-3 w-3" />
        <span>Verified Specialist</span>
      </Badge>
    ) : freelancer.profileStatus === "pending_review" ? (
      <Badge variant="warning">
        <Clock className="h-3 w-3" />
        <span>Pending Verification</span>
      </Badge>
    ) : (
      <Badge variant="secondary">
        <UserRound className="h-3 w-3" />
        <span>Registered Freelancer</span>
      </Badge>
    );

  const detailBySkill = new Map(
    (freelancer.skillDetails || []).map((d) => [d.name.toLowerCase(), d])
  );

  return (
    <Card
      interactive
      className={cn(
        "relative overflow-hidden",
        isApprovedByFreelancer && "border-[#34D399]/50 ring-1 ring-[#34D399]/35",
        isPendingApproval && "border-[#FBBF24]/45 ring-1 ring-[#FBBF24]/25",
        isDeclined && "border-[#FB7185]/40",
        isShortlisted && !isAppointedForProject && "border-[#8B9CFF]/40"
      )}
    >
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-bold text-[#080D1A] shadow-lg overflow-hidden",
                freelancer.avatarColor
              )}
            >
              {freelancer.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={freelancer.avatarUrl}
                  alt={freelancer.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(freelancer.name)
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-[var(--br-text)]">
                  {freelancer.name}
                </h3>
                <Badge variant="default" className="tabular-nums">
                  <Sparkles className="h-3 w-3" />
                  <span>{freelancer.matchScore}% Fit</span>
                </Badge>
                {evaluation && (
                  <Badge
                    variant={
                      evaluation.suitabilityVerdict === "Strong Specialist Match"
                        ? "success"
                        : evaluation.suitabilityVerdict === "Good Skill Fit"
                          ? "default"
                          : "secondary"
                    }
                  >
                    <Target className="h-3 w-3" />
                    <span>{evaluation.suitabilityVerdict}</span>
                  </Badge>
                )}
                {evaluation?.isFreelancerTailored && (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Tailored Pitch</span>
                  </Badge>
                )}
                {statusBadge}
                {isShortlisted && (
                  <Badge variant="default">
                    <Bookmark className="h-3 w-3" />
                    <span>Shortlisted</span>
                  </Badge>
                )}
                {isApprovedByFreelancer && (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Approved by Freelancer</span>
                  </Badge>
                )}
                {isPendingApproval && (
                  <Badge variant="warning">
                    <Clock className="h-3 w-3" />
                    <span>Appointed · Awaiting Approval</span>
                  </Badge>
                )}
                {isDeclined && (
                  <Badge variant="destructive">
                    <XCircle className="h-3 w-3" />
                    <span>Declined Appointment</span>
                  </Badge>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#929DB3]">
                {freelancer.title}
                {freelancer.email ? ` · ${freelancer.email}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onToggleShortlist && projectId && (
              <Button
                type="button"
                variant={isShortlisted ? "default" : "glass"}
                size="sm"
                onClick={() => onToggleShortlist(freelancer)}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isShortlisted ? "Shortlisted" : "Shortlist"}</span>
              </Button>
            )}
            <Button
              type="button"
              variant={isCompared ? "default" : "outline"}
              size="sm"
              onClick={() => onToggleCompare(freelancer.id)}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{isCompared ? "In Compare" : "Compare"}</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3 text-xs tabular-nums">
          <div>
            <p className="text-[#929DB3] flex items-center gap-1">
              <Briefcase className="h-3 w-3 text-[#8B9CFF]" />
              <span>Experience</span>
            </p>
            <p className="mt-0.5 font-semibold text-[#F4F6FC]">
              {freelancer.yearsOfExperience !== undefined
                ? `${freelancer.yearsOfExperience} yrs`
                : "Registered"}
            </p>
          </div>
          <div>
            <p className="text-[#929DB3] flex items-center gap-1">
              <DollarSign className="h-3 w-3 text-[#34D399]" />
              <span>Rate</span>
            </p>
            <p className="mt-0.5 font-semibold text-[#34D399] truncate">{rateLabel}</p>
          </div>
          <div>
            <p className="text-[#929DB3] flex items-center gap-1">
              <FolderGit2 className="h-3 w-3 text-[#A78BFA]" />
              <span>Portfolio &amp; Delivery</span>
            </p>
            <p className="mt-0.5 font-semibold text-[#F4F6FC]">
              {portfolioCount} portfolio · {freelancer.projectsCompleted} done
            </p>
          </div>
          <div>
            <p className="text-[#929DB3]">Availability</p>
            <p className="mt-0.5 font-semibold text-[#B4C0FF] truncate">
              {freelancer.availability} ({freelancer.timezone})
            </p>
          </div>
        </div>

        {/* 4-Dimension Match Rationale & Breakdown */}
        {evaluation && (
          <div className="rounded-xl border border-[#8B9CFF]/25 bg-[#8B9CFF]/[0.06] p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <p className="text-xs text-[#F4F6FC] leading-relaxed">
                <span className="font-semibold text-[#B4C0FF]">Why this match: </span>
                {evaluation.matchExplanation}
              </p>
              {evaluation.relevantPortfolioProjects.length > 0 && (
                <Badge variant="violet" className="shrink-0 text-[10px]">
                  {evaluation.relevantPortfolioProjects.length} Relevant Case{" "}
                  {evaluation.relevantPortfolioProjects.length === 1 ? "Study" : "Studies"}
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: "Skill Fit", value: evaluation.dimensions.skillFit, color: "bg-[#8B9CFF]" },
                {
                  label: "Domain & Portfolio",
                  value: evaluation.dimensions.domainAndPortfolioFit,
                  color: "bg-[#A78BFA]",
                },
                {
                  label: "Experience",
                  value: evaluation.dimensions.experienceFit,
                  color: "bg-[#34D399]",
                },
                {
                  label: "Readiness",
                  value: evaluation.dimensions.readinessAndAvailability,
                  color: "bg-sky-400",
                },
              ].map((dim) => (
                <div key={dim.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#929DB3]">{dim.label}</span>
                    <span className="font-semibold text-[#F4F6FC]">{dim.value}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className={`h-full rounded-full ${dim.color}`}
                      style={{ width: `${dim.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Intro or Freelancer-Tailored Pitch Summary */}
        <p className="text-xs sm:text-sm text-[#929DB3] leading-relaxed">
          {evaluation?.tailoredPitch ? (
            <>
              <span className="font-semibold text-[#34D399]">Tailored Pitch: </span>
              {evaluation.tailoredPitch.pitchSummary}
            </>
          ) : (
            freelancer.shortIntro
          )}
        </p>

        {/* Matched vs Gap Skills + Profile Skills */}
        <div className="space-y-2">
          {evaluation && (evaluation.matchedSkills.length > 0 || evaluation.missingSkills.length > 0) ? (
            <div className="flex flex-wrap gap-1.5">
              {evaluation.matchedSkills.map((m) => (
                <Badge key={`matched-${m.skill}`} variant="success" className="text-[11px]">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>
                    {m.skill}
                    {m.proficiency ? ` · ${m.proficiency}` : ""}
                    {m.years ? ` (${m.years}y)` : ""}
                  </span>
                </Badge>
              ))}
              {evaluation.missingSkills.slice(0, 3).map((gap) => (
                <Badge
                  key={`gap-${gap.skill}`}
                  variant={gap.priority === "must_have" ? "warning" : "secondary"}
                  className="text-[11px] opacity-85"
                >
                  <AlertTriangle className="h-3 w-3" />
                  <span>Gap: {gap.skill}</span>
                </Badge>
              ))}
              {evaluation.bonusSkills.slice(0, 4).map((skill) => {
                const det = detailBySkill.get(skill.toLowerCase());
                return (
                  <Badge key={`bonus-${skill}`} variant="secondary" className="text-[11px]">
                    {skill}
                    {det?.level ? ` · ${det.level}` : ""}
                  </Badge>
                );
              })}
            </div>
          ) : (
            (freelancer.skills.length > 0 || (freelancer.skillCategories?.length || 0) > 0) && (
              <div className="flex flex-wrap gap-1.5">
                {freelancer.skillCategories?.map((cat) => (
                  <Badge key={`cat-${cat}`} variant="violet" className="text-[11px]">
                    {cat}
                  </Badge>
                ))}
                {freelancer.skills.map((skill) => {
                  const det = detailBySkill.get(skill.toLowerCase());
                  return (
                    <Badge key={skill} variant="secondary" className="text-[11px]">
                      {skill}
                      {det?.level ? ` · ${det.level}` : ""}
                    </Badge>
                  );
                })}
              </div>
            )
          )}
        </div>

        {/* Links + actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#929DB3]">
            {freelancer.githubUrl && (
              <a
                href={freelancer.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#B4C0FF] hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                GitHub
              </a>
            )}
            {freelancer.portfolioUrl && (
              <a
                href={freelancer.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#B4C0FF] hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                Portfolio
              </a>
            )}
            {freelancer.linkedinUrl && (
              <a
                href={freelancer.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#B4C0FF] hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                LinkedIn
              </a>
            )}
            {freelancer.resumeFilename && (
              <span className="inline-flex items-center gap-1 text-[#34D399]">
                <FileText className="h-3 w-3" />
                Resume attached
              </span>
            )}
            {!freelancer.githubUrl &&
              !freelancer.portfolioUrl &&
              !freelancer.linkedinUrl &&
              !freelancer.resumeFilename && (
                <span>{freelancer.responseTime}</span>
              )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onPreviewProfile(freelancer)}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>View All Details</span>
            </Button>

            {isApprovedByFreelancer && projectId ? (
              <Button asChild size="sm" variant="outline" className="border-[#34D399]/50 text-[#34D399]">
                <Link href={`/client/projects/${projectId}`}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Track Progress</span>
                </Link>
              </Button>
            ) : isPendingApproval ? (
              <Button
                type="button"
                size="sm"
                variant="glass"
                onClick={() => onSelectSpecialist(freelancer)}
              >
                <Clock className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>Pending Approval · Update</span>
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => onSelectSpecialist(freelancer)}
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>{isDeclined ? "Re-appoint Freelancer" : "Appoint Freelancer"}</span>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
