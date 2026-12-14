"use client";

import React, { useState } from "react";
import {
  ExternalLink,
  Globe,
  Image as ImageIcon,
  ShieldAlert,
} from "lucide-react";
import { AnnotationPin } from "@/components/annotations/AnnotationPin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MediaPreviewSurface,
  WebsiteViewportMode,
  getMediaKindLabel,
  isPdfMedia,
  isVideoMedia,
} from "@/components/annotations/MediaPreviewSurface";
import { ReviewScreenshot, VisualAnnotation } from "@/types";
import { cn, validateLivePreviewUrl } from "@/lib/utils";

interface FreelancerAnnotationViewerProps {
  preview: ReviewScreenshot;
  annotations: VisualAnnotation[];
  selectedAnnotationId: string | null;
  onSelectAnnotation: (id: string) => void;
  activePage?: number;
  onPageChange?: (page: number) => void;
  currentTimeSec?: number;
  onTimeChange?: (sec: number) => void;
  websiteViewport?: WebsiteViewportMode;
  onWebsiteViewportChange?: (viewport: WebsiteViewportMode) => void;
  websiteScrollTop?: number;
}

export function FreelancerAnnotationViewer({
  preview,
  annotations,
  selectedAnnotationId,
  onSelectAnnotation,
  activePage: controlledPage,
  onPageChange: controlledOnPageChange,
  currentTimeSec: controlledTimeSec,
  onTimeChange: controlledOnTimeChange,
  websiteViewport: controlledWebsiteViewport,
  onWebsiteViewportChange: controlledOnWebsiteViewportChange,
  websiteScrollTop,
}: FreelancerAnnotationViewerProps) {
  const [viewMode, setViewMode] = useState<"media" | "live">("media");
  const [internalPage, setInternalPage] = useState(1);
  const [internalTimeSec, setInternalTimeSec] = useState(0);
  const [internalWebsiteViewport, setInternalWebsiteViewport] =
    useState<WebsiteViewportMode>("desktop");
  const [overlayInteractive, setOverlayInteractive] = useState(false);

  const activePage = controlledPage ?? internalPage;
  const setActivePage = controlledOnPageChange ?? setInternalPage;
  const currentTimeSec = controlledTimeSec ?? internalTimeSec;
  const setCurrentTimeSec = controlledOnTimeChange ?? setInternalTimeSec;
  const websiteViewport = controlledWebsiteViewport ?? internalWebsiteViewport;
  const setWebsiteViewport =
    controlledOnWebsiteViewportChange ?? setInternalWebsiteViewport;

  const isPdf = isPdfMedia(preview);
  const isVideo = isVideoMedia(preview);

  const urlCheck = preview.livePreviewUrl
    ? validateLivePreviewUrl(preview.livePreviewUrl)
    : { valid: false, reason: "No live preview URL attached." };

  const hasValidLiveUrl = Boolean(preview.livePreviewUrl && urlCheck.valid);

  const visibleAnnotations = isPdf
    ? annotations.filter(
        (ann) => ann.pageNumber === undefined || ann.pageNumber === activePage
      )
    : annotations;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] px-4 py-2.5 shadow-exec">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={viewMode === "media" ? "default" : "outline"}
            onClick={() => setViewMode("media")}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>
              Annotated {getMediaKindLabel(preview.kind).split(" ")[0]} ({preview.version})
            </span>
          </Button>
          {preview.livePreviewUrl && preview.kind !== "website" && (
            <Button
              type="button"
              size="sm"
              variant={viewMode === "live" ? "default" : "outline"}
              onClick={() => setViewMode("live")}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Live Preview URL</span>
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--br-text-secondary)]">
          <Badge variant="outline">{getMediaKindLabel(preview.kind)}</Badge>
          <Badge variant="secondary">{preview.viewport}</Badge>
          <span className="hidden sm:inline">Click any numbered pin to inspect feedback</span>
        </div>
      </div>

      {viewMode === "live" && preview.livePreviewUrl ? (
        <div className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] p-5 space-y-4 shadow-exec">
          {hasValidLiveUrl ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--br-text)]">
                    Validated External Staging Preview
                  </p>
                  <p className="truncate text-xs text-[var(--br-text-secondary)]">
                    {preview.livePreviewUrl}
                  </p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <a
                    href={preview.livePreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open Staging Tab</span>
                  </a>
                </Button>
              </div>
              <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-4 text-xs text-[var(--br-text-secondary)] leading-relaxed">
                External staging URLs are opened in a separate tab to respect frame security policies
                (CSP / X-Frame-Options). Switch back to{" "}
                <button
                  type="button"
                  onClick={() => setViewMode("media")}
                  className="font-semibold text-[var(--br-accent)] hover:underline"
                >
                  Annotated Deliverable
                </button>{" "}
                to inspect pinned client feedback directly on the visual deliverable.
              </div>
            </>
          ) : (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#D85C57]/35 bg-[#D85C57]/10 p-4 text-xs text-[var(--br-text)]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D85C57]" />
              <div>
                <p className="font-semibold text-[#B83E39]">Preview URL Blocked by Safety Check</p>
                <p className="mt-0.5 text-[var(--br-text-secondary)]">{urlCheck.reason}</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <MediaPreviewSurface
          media={preview}
          annotations={annotations}
          activePage={activePage}
          onPageChange={setActivePage}
          currentTimeSec={currentTimeSec}
          onTimeChange={setCurrentTimeSec}
          websiteViewport={websiteViewport}
          onWebsiteViewportChange={setWebsiteViewport}
          websiteScrollTop={websiteScrollTop}
          overlayInteractive={overlayInteractive}
          onToggleOverlayInteractive={setOverlayInteractive}
        >
          {visibleAnnotations.map((ann) => {
            const isSelected = selectedAnnotationId === ann.id;
            const dimmedVideoPin =
              isVideo &&
              typeof ann.timestampSec === "number" &&
              !isSelected &&
              Math.abs(ann.timestampSec - currentTimeSec) > 5;

            return (
              <div
                key={ann.id}
                className={cn(
                  "transition-opacity duration-200",
                  dimmedVideoPin ? "opacity-45 hover:opacity-100" : "opacity-100"
                )}
              >
                <AnnotationPin
                  annotation={ann}
                  selected={isSelected}
                  onSelect={onSelectAnnotation}
                />
              </div>
            );
          })}
        </MediaPreviewSurface>
      )}
    </div>
  );
}
