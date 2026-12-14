"use client";

import React from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { Project } from "@/types";
import { cn } from "@/lib/utils";

interface StageStep {
  key: string;
  label: string;
  href: string;
  state: "done" | "current" | "upcoming";
}

export function ProjectStageTimeline({ project }: { project: Project }) {
  const stageIndex =
    project.status === "brief_analysis" || project.status === "clarification_needed"
      ? 0
      : project.status === "matching"
        ? 1
        : project.status === "in_progress"
          ? 2
          : project.status === "awaiting_approval"
            ? 3
            : 4;

  const stages: StageStep[] = [
    {
      key: "clarify",
      label: "Clarify Brief",
      href: `/projects/${project.id}/clarifications`,
      state: stageIndex > 0 ? "done" : "current",
    },
    {
      key: "match",
      label: "Match Talent",
      href: `/projects/${project.id}/matching`,
      state: stageIndex > 1 ? "done" : stageIndex === 1 ? "current" : "upcoming",
    },
    {
      key: "collaborate",
      label: "Collaborate",
      href: `/projects/${project.id}`,
      state: stageIndex > 2 ? "done" : stageIndex === 2 ? "current" : "upcoming",
    },
    {
      key: "review",
      label: "Visual Review",
      href: `/projects/${project.id}/review`,
      state: stageIndex > 3 ? "done" : stageIndex === 3 ? "current" : "upcoming",
    },
    {
      key: "signoff",
      label: "Sign-off",
      href: `/projects/${project.id}`,
      state: stageIndex === 4 ? "done" : "upcoming",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[var(--br-text)] truncate">
          {project.title}
        </span>
        <Link
          href={`/projects/${project.id}`}
          className="text-[var(--br-accent)] font-medium hover:underline shrink-0 inline-flex items-center gap-1"
        >
          <span>Open Workspace</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {stages.map((s, idx) => (
          <Link
            key={s.key}
            href={s.href}
            className={cn(
              "group flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs transition-colors",
              s.state === "done"
                ? "border-[#5DAA79]/35 bg-[#5DAA79]/10 text-[#2E6B45] dark:text-[#7FD19C]"
                : s.state === "current"
                  ? "border-[var(--br-accent)] bg-[var(--br-accent-soft)] text-[var(--br-accent)] font-semibold"
                  : "border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text-secondary)] hover:border-[var(--br-accent-2)]"
            )}
          >
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums",
                s.state === "done"
                  ? "bg-[#5DAA79] text-white"
                  : s.state === "current"
                    ? "bg-[var(--br-accent)] text-white"
                    : "bg-[var(--br-border)] text-[var(--br-text-secondary)]"
              )}
            >
              {s.state === "done" ? <Check className="h-3 w-3 stroke-[2.5]" /> : idx + 1}
            </span>
            <span className="truncate">{s.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
