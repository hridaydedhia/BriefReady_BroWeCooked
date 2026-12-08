"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Star, ArrowUpRight } from "lucide-react";
import { FreelancerCandidate } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";

export function RecommendedSpecialistsCarousel({
  freelancers,
}: {
  freelancers: FreelancerCandidate[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 270, behavior: "smooth" });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--br-text-secondary)]">
          Approved BriefReady specialists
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
            No approved specialists yet
          </p>
          <p className="mt-1 text-[11px] text-[var(--br-text-secondary)]">
            Verified specialists will appear here once approved.
          </p>
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory"
        >
          {freelancers.map((f) => (
            <Link
              key={f.id}
              href="/freelancers"
              className="snap-start shrink-0 w-[236px] rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5 transition-colors hover:border-[var(--br-accent)] space-y-2.5"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--br-accent)] text-xs font-semibold text-white">
                  {getInitials(f.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--br-text)]">
                    {f.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--br-text-secondary)]">
                    {f.skills.slice(0, 2).join(" · ")}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] tabular-nums">
                <Badge variant="default" className="px-2 py-0 text-[10px]">
                  {f.matchScore}% Match
                </Badge>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--br-text)]">
                  <Star className="h-3 w-3 text-[#E7AD42] fill-[#E7AD42]" />
                  {f.rating.toFixed(1)}
                </span>
                <span className="font-semibold text-[#5DAA79]">
                  {f.completionRatio}%
                </span>
              </div>

              <div className="flex items-center justify-end text-[11px] font-medium text-[var(--br-accent)]">
                <span className="inline-flex items-center gap-0.5">
                  View Profile <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
