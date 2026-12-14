"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  MessageSquareWarning,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { ClientAppShell } from "@/components/layout/ClientAppShell";
import { AnnotationCanvas } from "@/components/annotations/AnnotationCanvas";
import { AnnotationComment } from "@/components/annotations/AnnotationComment";
import {
  WebsiteViewportMode,
  getMediaKindLabel,
} from "@/components/annotations/MediaPreviewSurface";
import { PrototypeNoticeBanner } from "@/components/shared/PrototypeNoticeBanner";
import { MilestoneStatusBadge } from "@/components/shared/ProjectStatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
import { validateLivePreviewUrl } from "@/lib/utils";
import { AnnotationStatus, VisualAnnotation } from "@/types";
import { cn } from "@/lib/utils";

export function VisualReviewView({ projectId }: { projectId?: string }) {
  const {
    projects,
    screenshots,
    annotations,
    addAnnotation,
    editAnnotation,
    updateAnnotationStatus,
    reviewAnnotationInterpretation,
    updateMilestoneStatus,
  } = useClientStore();
  const { notify } = useMidnightToast();

  const defaultScreen =
    (projectId && screenshots.find((s) => s.projectId === projectId)) || screenshots[0];

  const [selectedScreenId, setSelectedScreenId] = useState(defaultScreen?.id || "");
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const [activePage, setActivePage] = useState(1);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [websiteViewport, setWebsiteViewport] = useState<WebsiteViewportMode>("desktop");
  const [websiteScrollTop, setWebsiteScrollTop] = useState(0);
  const [changeDialogOpen, setChangeDialogOpen] = useState(false);
  const [changeNote, setChangeNote] = useState("");
  const [scopeWarningDetected, setScopeWarningDetected] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"All" | AnnotationStatus>("All");

  const activeScreen =
    screenshots.find((s) => s.id === selectedScreenId) || defaultScreen;
  const activeProject = projects.find((p) => p.id === activeScreen?.projectId);
  const activeMilestone = activeProject?.milestones.find(
    (m) => m.id === activeScreen?.milestoneId
  );

  const screenAnnotations = useMemo(
    () =>
      annotations.filter((a) => {
        if (a.screenshotId !== activeScreen?.id) return false;
        if (
          activeScreen?.kind === "website" &&
          activeScreen.livePreviewUrl &&
          a.websiteUrl &&
          a.websiteUrl !== activeScreen.livePreviewUrl
        ) {
          return false;
        }
        return true;
      }),
    [annotations, activeScreen?.id, activeScreen?.kind, activeScreen?.livePreviewUrl]
  );

  const handleScreenChange = (nextScreenId: string) => {
    setSelectedScreenId(nextScreenId);
    setSelectedAnnotationId(null);
    setActivePage(1);
    setCurrentTimeSec(0);
    setWebsiteViewport("desktop");
    setWebsiteScrollTop(0);
  };

  const syncAnchorForAnnotation = (ann: VisualAnnotation | undefined) => {
    if (!ann) return;
    if (typeof ann.pageNumber === "number") {
      setActivePage(ann.pageNumber);
    }
    if (typeof ann.timestampSec === "number") {
      setCurrentTimeSec(ann.timestampSec);
    }
    if (ann.websiteViewport) {
      setWebsiteViewport(ann.websiteViewport);
    }
    if (typeof ann.scrollY === "number") {
      setWebsiteScrollTop(ann.scrollY);
    }
  };

  const handleSelectAnnotationById = (id: string) => {
    setSelectedAnnotationId(id);
    const ann = screenAnnotations.find((item) => item.id === id);
    syncAnchorForAnnotation(ann);
  };

  const filteredSidebarAnnotations = useMemo(
    () =>
      statusFilter === "All"
        ? screenAnnotations
        : screenAnnotations.filter((a) => a.status === statusFilter),
    [screenAnnotations, statusFilter]
  );

  if (!activeScreen) {
    return (
      <ClientAppShell title="Visual Review & Annotation">
        <EmptyState
          icon={Eye}
          title="No milestone deliverables uploaded yet"
          description="Once your specialist uploads a milestone preview (image, PDF, video, or website), you can place pins, draw regions, and review AI interpretation suggestions here."
        />
      </ClientAppShell>
    );
  }

  const handleCreateAnnotation = (draft: {
    shape: "pin" | "region";
    regionStyle?: VisualAnnotation["regionStyle"];
    pinColor?: string;
    priority?: VisualAnnotation["priority"];
    categoryTag?: string;
    x: number;
    y: number;
    width?: number;
    height?: number;
    timestampSec?: number;
    pageNumber?: number;
    websiteUrl?: string;
    websiteViewport?: WebsiteViewportMode;
    scrollX?: number;
    scrollY?: number;
    comment: string;
  }) => {
    const created = addAnnotation({
      screenshotId: activeScreen.id,
      projectId: activeScreen.projectId,
      milestoneId: activeScreen.milestoneId,
      ...draft,
    });
    setSelectedAnnotationId(created.id);

    const outOfScopeHint = /real-time|live feed|payment|billing|bloomberg/i.test(
      draft.comment
    );
    setScopeWarningDetected(outOfScopeHint);

    notify({
      title: `Annotation #${created.indexNumber} added`,
      description:
        "AI drafted an interpretation suggestion. Specialist must review before implementation.",
      variant: "success",
    });
  };

  return (
    <ClientAppShell
      title="Visual Review & Annotation"
      subtitle={`${activeScreen.title} · ${activeScreen.viewport}`}
    >
      <div className="space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-72 sm:w-88">
              <Select value={activeScreen.id} onValueChange={handleScreenChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {screenshots.map((scr) => (
                    <SelectItem key={scr.id} value={scr.id}>
                      [{getMediaKindLabel(scr.kind).split(" ")[0]}] {scr.title} ({scr.version})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Badge variant="outline">{getMediaKindLabel(activeScreen.kind)}</Badge>
            {activeMilestone && <MilestoneStatusBadge status={activeMilestone.status} />}
            <Badge variant="secondary">Uploaded by {activeScreen.uploadedBy}</Badge>
            {activeScreen.livePreviewUrl &&
              validateLivePreviewUrl(activeScreen.livePreviewUrl).valid && (
                <a
                  href={activeScreen.livePreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--br-accent)]/30 bg-[var(--br-accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--br-accent)] hover:opacity-90"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>Live Preview URL</span>
                </a>
              )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeProject && (
              <Button asChild variant="ghost" size="sm">
                <Link href={`/client/projects/${activeProject.id}`}>Back to Workspace</Link>
              </Button>
            )}

            {activeProject && activeMilestone && activeMilestone.status !== "Approved" && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setChangeDialogOpen(true)}
                >
                  <MessageSquareWarning className="h-4 w-4 text-[#E7AD42]" />
                  <span>Request Changes</span>
                </Button>
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => {
                    updateMilestoneStatus(
                      activeProject.id,
                      activeMilestone.id,
                      "Approved"
                    );
                    notify({
                      title: "Milestone approved",
                      description: `${activeMilestone.title} approved and next phase unlocked.`,
                      variant: "success",
                    });
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Approve Milestone</span>
                </Button>
              </>
            )}
          </div>
        </div>

        <PrototypeNoticeBanner
          title="Multi-Media Visual Review (Image, PDF, Video & Website)"
          message="Annotate images, multi-page PDF specs, timestamped video walkthroughs, and responsive website previews. AI interpretations are marked as suggestions — specialists review, edit, accept, or reject them inside the Developer Portal."
        />

        {scopeWarningDetected && (
          <Card className="border-[#E7AD42]/45 bg-[#E7AD42]/[0.08]">
            <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
              <div className="flex items-start gap-2.5 text-xs">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#E7AD42]" />
                <div>
                  <p className="font-semibold text-[var(--br-text)]">
                    Potential Scope Expansion Detected in Annotation
                  </p>
                  <p className="text-[var(--br-text-secondary)]">
                    Your comment mentions capabilities outside the confirmed brief. BriefReady
                    will log this as a separate scope-change request instead of silently mutating
                    original requirements.
                  </p>
                </div>
              </div>
              {activeProject && (
                <Button asChild size="sm" variant="outline">
                  <Link href={`/client/projects/${activeProject.id}`}>View Scope Tab</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr] items-start">
          <AnnotationCanvas
            key={`${activeScreen.id}:${activeScreen.livePreviewUrl || ""}`}
            screenshot={activeScreen}
            annotations={screenAnnotations}
            selectedAnnotationId={selectedAnnotationId}
            onSelectAnnotation={handleSelectAnnotationById}
            onCreateAnnotation={handleCreateAnnotation}
            activePage={activePage}
            onPageChange={setActivePage}
            currentTimeSec={currentTimeSec}
            onTimeChange={setCurrentTimeSec}
            websiteViewport={websiteViewport}
            onWebsiteViewportChange={setWebsiteViewport}
            websiteScrollTop={websiteScrollTop}
          />

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <h3 className="text-sm font-semibold text-[var(--br-text)] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#49A8CF]" />
                <span>Annotations &amp; AI Interpretations ({screenAnnotations.length})</span>
              </h3>
              <span className="text-xs text-[var(--br-muted)]">Click a pin to highlight</span>
            </div>

            {screenAnnotations.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 px-1">
                {(["All", "Open", "Interpreted", "Accepted", "Resolved"] as const).map(
                  (st) => {
                    const count =
                      st === "All"
                        ? screenAnnotations.length
                        : screenAnnotations.filter((a) => a.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                          statusFilter === st
                            ? "border-[var(--br-accent)] bg-[var(--br-accent-soft)] text-[var(--br-text)]"
                            : "border-[var(--br-border)] text-[var(--br-muted)] hover:text-[var(--br-text)]"
                        )}
                      >
                        {st} ({count})
                      </button>
                    );
                  }
                )}
              </div>
            )}

            {filteredSidebarAnnotations.length === 0 ? (
              <EmptyState
                icon={Eye}
                title={
                  screenAnnotations.length === 0
                    ? "No annotations on this deliverable yet"
                    : `No ${statusFilter.toLowerCase()} annotations`
                }
                description={
                  screenAnnotations.length === 0
                    ? "Click Pin Point, Highlight Box, or Draw Circle above the preview to place feedback."
                    : "Switch filter above to view annotations in other states."
                }
              />
            ) : (
              <div className="space-y-3 max-h-[760px] overflow-y-auto pr-1">
                {filteredSidebarAnnotations.map((ann) => (
                  <AnnotationComment
                    key={ann.id}
                    annotation={ann}
                    selected={selectedAnnotationId === ann.id}
                    onSelect={() => handleSelectAnnotationById(ann.id)}
                    onJumpToAnchor={() => syncAnchorForAnnotation(ann)}
                    readOnlyInterpretation={true}
                    onEditComment={(updatedComment) => {
                      editAnnotation(ann.id, updatedComment);
                      notify({
                        title: `Annotation #${ann.indexNumber} updated`,
                        description: "Feedback comment and AI interpretation refreshed.",
                        variant: "success",
                      });
                    }}
                    onStatusChange={(status) => {
                      updateAnnotationStatus(ann.id, status);
                      notify({
                        title:
                          status === "Open"
                            ? `Annotation #${ann.indexNumber} reopened`
                            : `Annotation #${ann.indexNumber} marked ${status}`,
                        variant: "success",
                      });
                    }}
                    onReviewInterpretation={(action, editedSummary) => {
                      reviewAnnotationInterpretation(ann.id, action, editedSummary);
                      notify({
                        title: `Specialist ${action} AI interpretation`,
                        description: "Status updated in the annotation audit trail.",
                        variant: action === "rejected" ? "warning" : "success",
                      });
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={changeDialogOpen} onOpenChange={setChangeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Request Visual Changes</DialogTitle>
            <DialogDescription>
              Summarize the milestone changes based on your annotations. This notifies{" "}
              {activeScreen.uploadedBy} and keeps the next phase locked.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={changeNote}
            onChange={(e) => setChangeNote(e.target.value)}
            placeholder="e.g., Please address annotations #1 and #2 and upload v2.5..."
            rows={4}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setChangeDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!changeNote.trim()}
              onClick={() => {
                if (activeProject && activeMilestone) {
                  updateMilestoneStatus(
                    activeProject.id,
                    activeMilestone.id,
                    "In Progress",
                    changeNote.trim()
                  );
                  notify({
                    title: "Change request sent",
                    description: "Milestone returned to In Progress for specialist revisions.",
                    variant: "warning",
                  });
                }
                setChangeNote("");
                setChangeDialogOpen(false);
              }}
            >
              Submit Change Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ClientAppShell>
  );
}
