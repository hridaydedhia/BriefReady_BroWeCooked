"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, FolderKanban, LayoutGrid, List, Plus, Search } from "lucide-react";
import { ClientAppShell } from "@/components/layout/ClientAppShell";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { ProjectStatusBadge } from "@/components/shared/ProjectStatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useClientStore } from "@/hooks/useClientStore";
import { formatRelativeDate, formatShortDate } from "@/lib/utils";
import { ProjectStatus } from "@/types";

function ProjectsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const { projects } = useClientStore();

  const [query, setQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState<"all" | ProjectStatus>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [projects, query, statusFilter]);

  return (
    <ClientAppShell
      title="Projects"
      subtitle="All client briefs, active specialist workspaces, and completed deliveries"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--br-muted)]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by project title or category..."
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--br-border)] bg-[var(--br-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Table view"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === "table"
                    ? "bg-[var(--br-accent)] text-[#080D1A] font-semibold"
                    : "text-[var(--br-text-secondary)] hover:text-[var(--br-text)]"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === "grid"
                    ? "bg-[var(--br-accent)] text-[#080D1A] font-semibold"
                    : "text-[var(--br-text-secondary)] hover:text-[var(--br-text)]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Cards</span>
              </button>
            </div>

            <Button asChild size="sm">
              <Link href="/projects/new">
                <Plus className="h-4 w-4" />
                <span>Create Guided Brief</span>
              </Link>
            </Button>
          </div>
        </div>

        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as "all" | ProjectStatus)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({projects.length})</TabsTrigger>
            <TabsTrigger value="awaiting_approval">
              Awaiting Approval (
              {projects.filter((p) => p.status === "awaiting_approval").length})
            </TabsTrigger>
            <TabsTrigger value="in_progress">
              In Progress ({projects.filter((p) => p.status === "in_progress").length})
            </TabsTrigger>
            <TabsTrigger value="matching">
              Matching ({projects.filter((p) => p.status === "matching").length})
            </TabsTrigger>
            <TabsTrigger value="brief_analysis">
              Brief Analysis (
              {projects.filter((p) => p.status === "brief_analysis").length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({projects.filter((p) => p.status === "completed").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No matching projects"
            description="Adjust your search query or start a new guided brief to generate AI requirement extraction and specialist matching."
            action={
              <Button asChild>
                <Link href="/projects/new">
                  <Plus className="h-4 w-4" />
                  <span>Create New Project</span>
                </Link>
              </Button>
            }
          />
        ) : viewMode === "table" ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Target Date</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((project) => {
                const total = project.milestones.length;
                const approved = project.milestones.filter((m) => m.status === "Approved").length;
                const pct = total > 0 ? Math.round((approved / total) * 100) : project.clarityScore;
                const href =
                  project.status === "brief_analysis"
                    ? `/projects/${project.id}/brief`
                    : project.status === "matching"
                      ? `/projects/${project.id}/matching`
                      : `/client/projects/${project.id}`;
                return (
                  <TableRow key={project.id}>
                    <TableCell>
                      <Link
                        href={href}
                        className="font-semibold text-[var(--br-text)] hover:text-[var(--br-accent)]"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs text-[var(--br-text-secondary)] line-clamp-1 max-w-xs">
                        {project.summary}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs font-medium text-[var(--br-text-secondary)]">
                      {project.category}
                    </TableCell>
                    <TableCell>
                      <ProjectStatusBadge status={project.status} />
                    </TableCell>
                    <TableCell className="w-40">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] tabular-nums text-[var(--br-text-secondary)]">
                          <span>{total > 0 ? `${approved}/${total} ms` : "Clarity"}</span>
                          <span className="font-semibold text-[var(--br-text)]">{pct}%</span>
                        </div>
                        <Progress value={pct} />
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-[var(--br-text-secondary)] tabular-nums">
                      {formatShortDate(project.targetEndDate)}
                    </TableCell>
                    <TableCell className="text-xs text-[var(--br-text-secondary)] tabular-nums">
                      {formatRelativeDate(project.updatedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={href}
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
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </ClientAppShell>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={null}>
      <ProjectsContent />
    </Suspense>
  );
}
