"use client";

import React, { useMemo, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowUpRight, Sparkles } from "lucide-react";
import { FreelancerCandidate, Project } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { evaluateAndRankFreelancersForProject } from "@/services/matchingEngine";
import { cn, getInitials } from "@/lib/utils";

export function RecommendedSpecialistsCarousel({
  freelancers,
  activeProject,
}: {
  freelancers: FreelancerCandidate[];
  activeProject?: Project;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const rankedFreelancers = useMemo(
    () => evaluateAndRankFreelancersForProject(freelancers, activeProject).candidates,
    [freelancers, activeProject]
  );

  const scrollBy = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 270, behavior: "smooth" });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--br-muted)]">
          {activeProject
            ? `Ranked for "${activeProject.title}" (${rankedFreelancers.length} specialists)`
            : `All registered freelancers (${rankedFreelancers.length})`}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="glass"
            size="icon"
            onClick={() => scrollBy(-1)}
            className="h-7 w-7"
            aria-label="Previous specialists"
            disabled={freelancers.length === 0}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="glass"
            size="icon"
            onClick={() => scrollBy(1)}
            className="h-7 w-7"
            aria-label="Next specialists"
            disabled={freelancers.length === 0}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {freelancers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--br-border-strong)] bg-[var(--br-surface-alt)] px-4 py-8 text-center">
          <p className="text-xs font-medium text-[var(--br-text)]">
            No registered freelancers yet
          </p>
          <p className="mt-1 text-[11px] text-[var(--br-muted)]">
            Registered freelancers will appear here automatically so you can inspect and appoint them.
          </p>
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory"
        >
        {rankedFreelancers.map((f) => {
          const matchedTop =
            f.matchEvaluation?.matchedSkills.slice(0, 2).map((m) => m.skill) || [];
          return (
          <Link
            key={f.id}
            href={activeProject ? `/projects/${activeProject.id}/matching` : "/freelancers"}
            style={{
              borderColor: "var(--br-border)",
              backgroundColor: "var(--br-surface)",
            }}
            className="snap-start shrink-0 w-[260px] rounded-2xl border p-3.5 transition-all hover:border-[var(--br-accent)] space-y-2.5"
          >
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-[#080D1A]",
                  f.avatarColor
                )}
              >
                {getInitials(f.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[var(--br-text)]">
                  {f.name}
                </p>
                <p className="truncate text-[11px] text-[var(--br-muted)]">
                  {matchedTop.length > 0
                    ? `Matches: ${matchedTop.join(" · ")}`
                    : f.skills.length > 0
                      ? f.skills.slice(0, 2).join(" · ")
                      : f.title}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1 text-[11px]">
              <Badge variant="violet" className="px-2 py-0 text-[10px]">
                <Sparkles className="h-2.5 w-2.5 mr-1" />
                {f.matchScore}% Fit
              </Badge>
              {f.matchEvaluation?.isFreelancerTailored ? (
                <Badge variant="success" className="px-2 py-0 text-[10px]">
                  Tailored Pitch
                </Badge>
              ) : (
                <Badge
                  variant={f.profileStatus === "approved" ? "success" : "secondary"}
                  className="px-2 py-0 text-[10px]"
                >
                  {f.profileStatus === "approved" ? "Verified" : "Registered"}
                </Badge>
              )}
            </div>

            {f.matchEvaluation && (
              <p className="line-clamp-2 text-[10px] text-[var(--br-muted)] leading-snug">
                {f.matchExplanation}
              </p>
            )}

            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--br-muted)] truncate">
                {f.startingRate !== null && f.startingRate !== undefined
                  ? `${f.currency || "USD"} ${f.startingRate}/${f.pricingType === "Fixed Project" ? "proj" : "hr"}`
                  : `${f.yearsOfExperience ?? 0} yrs exp`}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[var(--br-accent)] shrink-0">
                Compare &amp; Appoint <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        );
        })}
        </div>
      )}
    </div>
  );
}
