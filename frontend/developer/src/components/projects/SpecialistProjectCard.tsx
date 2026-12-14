import React from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Layers, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SpecialistProject } from "@/types";
import { formatShortDate } from "@/lib/utils";

export function SpecialistProjectCard({ project }: { project: SpecialistProject }) {
  return (
    <Card interactive>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={project.status === "Completed" ? "success" : "default"}>
                {project.status}
              </Badge>
              <Badge variant="secondary">{project.briefVersion}</Badge>
            </div>
            <h3 className="truncate text-base font-semibold text-[var(--br-text)]">
              {project.title}
            </h3>
            <p className="text-xs text-[var(--br-text-secondary)]">
              Client: {project.clientName} ({project.clientCompany})
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3 text-xs space-y-1">
          <p className="text-[var(--br-text-secondary)] flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-[var(--br-accent)]" />
            <span>{project.currentPhase}</span>
          </p>
          <p className="text-[var(--br-text)] font-medium">Next: {project.nextMilestone}</p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--br-text-secondary)]">Overall Progress</span>
            <span className="font-semibold text-[var(--br-text)] tabular-nums">{project.progress}%</span>
          </div>
          <Progress value={project.progress} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--br-border)]">
          <div className="flex items-center gap-3 text-[11px] text-[var(--br-text-secondary)] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-[var(--br-muted)]" />
              Due {formatShortDate(project.dueDate)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#5DAA79]" />
              {project.teamMembers.length} members
            </span>
          </div>

          <Button asChild size="sm">
            <Link href={`/projects/${project.id}`}>
              <span>View Workspace</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
