"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Eye,
  Send,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { FreelancerAppShell } from "@/components/freelancer/FreelancerAppShell";
import { FreelancerAnnotationViewer } from "@/components/freelancer/FreelancerAnnotationViewer";
import { FreelancerAIInterpretationPanel } from "@/components/freelancer/FreelancerAIInterpretationPanel";
import { AttachPreviewModal } from "@/components/freelancer/AttachPreviewModal";
import {
  WebsiteViewportMode,
  getMediaKindLabel,
} from "@/components/annotations/MediaPreviewSurface";
import { MilestoneStatusBadge } from "@/components/shared/ProjectStatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUnifiedWorkspace } from "@/hooks/useClientStore";
import { useMidnightToast } from "@/components/ui/toast";

function FreelancerReviewsContent() {
  const searchParams = useSearchParams();
  const requestedScreen = searchParams.get("screen");

  const {
    projects,
    screenshots,
    annotations,
    reviewAnnotationInterpretation,
    updateAnnotationStatus,
    updateMilestoneStatus,
  } = useUnifiedWorkspace();
  const { notify } = useMidnightToast();

  const [selectedScreenId, setSelectedScreenId] = useState(
    requestedScreen || screenshots[0]?.id || ""
  );
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const [activePage, setActivePage] = useState(1);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [websiteViewport, setWebsiteViewport] = useState<WebsiteViewportMode>("desktop");
  const [websiteScrollTop, setWebsiteScrollTop] = useState(0);
  const [attachModalOpen, setAttachModalOpen] = useState(false);

  useEffect(() => {
    if (requestedScreen && screenshots.some((s) => s.id === requestedScreen)) {
      setSelectedScreenId(requestedScreen);
      setActivePage(1);
      setCurrentTimeSec(0);
      setWebsiteViewport("desktop");
      setWebsiteScrollTop(0);
    }
  }, [requestedScreen, screenshots]);

  const activeScreen =
    screenshots.find((s) => s.id === selectedScreenId) || screenshots[0];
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

  const handleScreenChange = (nextId: string) => {
    setSelectedScreenId(nextId);
    setSelectedAnnotationId(null);
    setActivePage(1);
    setCurrentTimeSec(0);
    setWebsiteViewport("desktop");
    setWebsiteScrollTop(0);
  };

  const handleSelectAnnotation = (annId: string) => {
    setSelectedAnnotationId(annId);
    const ann = screenAnnotations.find((item) => item.id === annId);
    if (ann && typeof ann.pageNumber === "number") {
      setActivePage(ann.pageNumber);
    }
    if (ann && typeof ann.timestampSec === "number") {
      setCurrentTimeSec(ann.timestampSec);
    }
    if (ann?.websiteViewport) {
      setWebsiteViewport(ann.websiteViewport);
    }
    if (ann && typeof ann.scrollY === "number") {
      setWebsiteScrollTop(ann.scrollY);
    }
  };

  if (!activeScreen) {
    return (
      <FreelancerAppShell title="Visual Reviews & Client Feedback">
        <EmptyState
          icon={Eye}
          title="No deliverable previews submitted yet"
          description="Submit a milestone preview from the Milestones board to collect pinned visual annotations from the Client."
          action={
            <Button asChild>
              <Link href="/freelancer/milestones">Go to Milestones</Link>
            </Button>
          }
        />
      </FreelancerAppShell>
    );
  }

  const openCount = screenAnnotations.filter((a) => a.status !== "Resolved").length;

  return (
    <FreelancerAppShell
      title="Visual Reviews & Client Feedback"
      subtitle={`${activeScreen.title} (${activeScreen.version}) · Inspect client pins & respond`}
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

            {activeMilestone && <MilestoneStatusBadge status={activeMilestone.status} />}
            <Badge variant={openCount > 0 ? "warning" : "success"} className="tabular-nums">
              {openCount > 0 ? `${openCount} open feedback items` : "All feedback resolved"}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeProject && (
              <Button asChild variant="ghost" size="sm">
                <Link href={`/freelancer/projects/${activeProject.id}`}>
                  Project Workspace
                </Link>
              </Button>
            )}

            {activeProject && activeMilestone && activeMilestone.status !== "Approved" && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAttachModalOpen(true)}
                >
                  <UploadCloud className="h-4 w-4 text-[#49A8CF]" />
                  <span>Submit Updated Preview</span>
                </Button>

                {activeMilestone.status !== "In Review" && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      updateMilestoneStatus(
                        activeProject.id,
                        activeMilestone.id,
                        "In Review"
                      );
                      notify({
                        title: "Resubmitted for Client Review",
                        description: `${activeMilestone.title} is back In Review.`,
                        variant: "success",
                      });
                    }}
                  >
                    <Send className="h-4 w-4" />
                    <span>Resubmit Milestone for Review</span>
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {activeMilestone?.changeRequestNote && activeMilestone.status !== "Approved" && (
          <Card className="border-[#D85C57]/40 bg-[#D85C57]/[0.07]">
            <CardContent className="flex items-start gap-3 p-4 text-xs sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D85C57]" />
              <div>
                <p className="font-semibold text-[#B83E39]">
                  Client Change Request on {activeMilestone.title}
                </p>
                <p className="mt-0.5 text-[var(--br-text-secondary)] leading-relaxed">
                  &ldquo;{activeMilestone.changeRequestNote}&rdquo;
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr] items-start">
          <FreelancerAnnotationViewer
            key={`${activeScreen.id}:${activeScreen.livePreviewUrl || ""}`}
            preview={activeScreen}
            annotations={screenAnnotations}
            selectedAnnotationId={selectedAnnotationId}
            onSelectAnnotation={handleSelectAnnotation}
            activePage={activePage}
            onPageChange={setActivePage}
            currentTimeSec={currentTimeSec}
            onTimeChange={setCurrentTimeSec}
            websiteViewport={websiteViewport}
            onWebsiteViewportChange={setWebsiteViewport}
            websiteScrollTop={websiteScrollTop}
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-[var(--br-text)] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#49A8CF]" />
                <span>Client Annotations &amp; AI Triage ({screenAnnotations.length})</span>
              </h2>
              <span className="text-xs text-[var(--br-muted)]">Specialist action required</span>
            </div>

            {screenAnnotations.length === 0 ? (
              <EmptyState
                icon={Eye}
                title="No client annotations on this preview yet"
                description="Once the Client pins feedback on this preview version, each comment and AI interpretation will appear here for your review."
              />
            ) : (
              <div className="space-y-3 max-h-[760px] overflow-y-auto pr-1">
                {screenAnnotations.map((ann) => (
                  <FreelancerAIInterpretationPanel
                    key={ann.id}
                    annotation={ann}
                    selected={selectedAnnotationId === ann.id}
                    onSelect={() => handleSelectAnnotation(ann.id)}
                    onReviewInterpretation={(action, editedSummary) => {
                      reviewAnnotationInterpretation(ann.id, action, editedSummary);
                      notify({
                        title: `AI interpretation ${action}`,
                        description:
                          "Your specialist decision is immediately visible in the Client's review thread.",
                        variant: action === "rejected" ? "warning" : "success",
                      });
                    }}
                    onUpdateStatus={(status) => {
                      updateAnnotationStatus(ann.id, status);
                      notify({
                        title: `Annotation #${ann.indexNumber} marked ${status}`,
                        description: "Client visual review updated.",
                        variant: "success",
                      });
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {activeProject && (
        <AttachPreviewModal
          open={attachModalOpen}
          onOpenChange={setAttachModalOpen}
          project={activeProject}
          initialMilestone={activeMilestone}
          onAttached={(created) => handleScreenChange(created.id)}
        />
      )}
    </FreelancerAppShell>
  );
}

export default function FreelancerReviewsPage() {
  return (
    <Suspense
      fallback={
        <FreelancerAppShell title="Visual Reviews & Client Feedback">
          <p className="text-sm text-[var(--br-text-secondary)]">
            Loading visual review workspace...
          </p>
        </FreelancerAppShell>
      }
    >
      <FreelancerReviewsContent />
    </Suspense>
  );
}
