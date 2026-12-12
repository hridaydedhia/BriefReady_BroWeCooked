"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  FileText,
  Scale,
  Sparkles,
  Star,
  UserRound,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FreelancerCandidate } from "@/types";
import { cn, getInitials } from "@/lib/utils";

interface FreelancerCardProps {
  freelancer: FreelancerCandidate;
  isSelectedForProject?: boolean;
  isCompared: boolean;
  onToggleCompare: (id: string) => void;
  onPreviewProfile: (freelancer: FreelancerCandidate) => void;
  onSelectSpecialist: (freelancer: FreelancerCandidate) => void;
}

export function FreelancerCard({
  freelancer,
  isSelectedForProject,
  isCompared,
  onToggleCompare,
  onPreviewProfile,
  onSelectSpecialist,
}: FreelancerCardProps) {
  return (
    <Card
      interactive
      className={cn(
        "relative overflow-hidden",
        isSelectedForProject && "border-[#5DAA79] ring-1 ring-[#5DAA79]/25"
      )}
    >
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3E4A5B] text-sm font-semibold text-white">
              {getInitials(freelancer.name)}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-[var(--br-text)]">
                  {freelancer.name}
                </h3>
                <Badge variant="default" className="tabular-nums">
                  <Sparkles className="h-3 w-3" />
                  <span>{freelancer.matchScore}% Match</span>
                </Badge>
                {isSelectedForProject && (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Selected for Project</span>
                  </Badge>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[var(--br-text-secondary)]">
                {freelancer.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
            <p className="text-[var(--br-muted)]">Rating</p>
            <p className="mt-0.5 font-semibold text-[var(--br-text)] flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-[#E7AD42] fill-[#E7AD42]" />
              {freelancer.rating.toFixed(2)}{" "}
              <span className="text-[var(--br-muted)] font-normal">
                ({freelancer.ratingCount})
              </span>
            </p>
          </div>
          <div>
            <p className="text-[var(--br-muted)]">Completion Ratio</p>
            <p className="mt-0.5 font-semibold text-[#3A7D53]">
              {freelancer.completionRatio}%
            </p>
          </div>
          <div>
            <p className="text-[var(--br-muted)]">Projects Delivered</p>
            <p className="mt-0.5 font-semibold text-[var(--br-text)]">
              {freelancer.projectsCompleted} projects
            </p>
          </div>
          <div>
            <p className="text-[var(--br-muted)]">Availability</p>
            <p className="mt-0.5 font-semibold text-[var(--br-accent)] truncate">
              {freelancer.availability}
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[var(--br-text-secondary)] leading-relaxed">
          {freelancer.shortIntro}
        </p>

        <div className="rounded-lg border border-[var(--br-accent)]/20 bg-[var(--br-accent-soft)] p-3.5 text-xs leading-relaxed">
          <span className="font-semibold text-[var(--br-accent)]">Why Shortlisted: </span>
          <span className="text-[var(--br-text)]">{freelancer.matchExplanation}</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {freelancer.skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="text-[11px]">
              {skill}
            </Badge>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--br-border)] pt-3.5">
          <div className="flex items-center gap-2 text-xs text-[var(--br-text-secondary)]">
            <Clock className="h-3.5 w-3.5 text-[var(--br-accent)]" />
            <span>
              Est. {freelancer.tailoredProposal.estimatedTimeline} · {freelancer.responseTime}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onPreviewProfile(freelancer)}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Profile &amp; Proposal</span>
            </Button>

            {!isSelectedForProject && (
              <Button
                type="button"
                size="sm"
                onClick={() => onSelectSpecialist(freelancer)}
              >
                <UserRound className="h-3.5 w-3.5" />
                <span>Select Specialist</span>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
