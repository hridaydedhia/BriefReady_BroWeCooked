"use client";

import React, { useEffect, useRef, useState } from "react";
import { CircleDot, MapPin, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AnnotationPin } from "@/components/annotations/AnnotationPin";
import {
  MediaPreviewSurface,
  WebsiteViewportMode,
  isPdfMedia,
  isVideoMedia,
  isWebsiteMedia,
} from "@/components/annotations/MediaPreviewSurface";
import { AnnotationShape, ReviewScreenshot, VisualAnnotation } from "@/types";
import { cn, formatTimestamp } from "@/lib/utils";

interface PendingDraft {
  shape: AnnotationShape;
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
}

interface AnnotationCanvasProps {
  screenshot: ReviewScreenshot;
  annotations: VisualAnnotation[];
  selectedAnnotationId: string | null;
  onSelectAnnotation: (id: string) => void;
  onCreateAnnotation: (draft: PendingDraft & { comment: string }) => void;
  activePage?: number;
  onPageChange?: (page: number) => void;
  currentTimeSec?: number;
  onTimeChange?: (sec: number) => void;
  websiteViewport?: WebsiteViewportMode;
  onWebsiteViewportChange?: (viewport: WebsiteViewportMode) => void;
  websiteScrollTop?: number;
  onWebsiteScrollChange?: (scroll: { scrollX: number; scrollY: number }) => void;
}

export function AnnotationCanvas({
  screenshot,
  annotations,
  selectedAnnotationId,
  onSelectAnnotation,
  onCreateAnnotation,
  activePage: controlledPage,
  onPageChange: controlledOnPageChange,
  currentTimeSec: controlledTimeSec,
  onTimeChange: controlledOnTimeChange,
  websiteViewport: controlledWebsiteViewport,
  onWebsiteViewportChange: controlledOnWebsiteViewportChange,
  websiteScrollTop: controlledWebsiteScrollTop,
  onWebsiteScrollChange: controlledOnWebsiteScrollChange,
}: AnnotationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tool, setTool] = useState<AnnotationShape>("pin");
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);
  const [pendingDraft, setPendingDraft] = useState<PendingDraft | null>(null);
  const [comment, setComment] = useState("");
  const [internalPage, setInternalPage] = useState(1);
  const [internalTimeSec, setInternalTimeSec] = useState(0);
  const [internalWebsiteViewport, setInternalWebsiteViewport] =
    useState<WebsiteViewportMode>("desktop");
  const [websiteScroll, setWebsiteScroll] = useState({ scrollX: 0, scrollY: 0 });
  const [overlayInteractive, setOverlayInteractive] = useState(true);

  const activePage = controlledPage ?? internalPage;
  const setActivePage = controlledOnPageChange ?? setInternalPage;
  const currentTimeSec = controlledTimeSec ?? internalTimeSec;
  const setCurrentTimeSec = controlledOnTimeChange ?? setInternalTimeSec;
  const websiteViewport = controlledWebsiteViewport ?? internalWebsiteViewport;
  const setWebsiteViewport =
    controlledOnWebsiteViewportChange ?? setInternalWebsiteViewport;

  const isPdf = isPdfMedia(screenshot);
  const isVideo = isVideoMedia(screenshot);
  const isWebsite = isWebsiteMedia(screenshot);

  // Clear pending drafts & scroll tracking whenever switching deliverables/websites
  useEffect(() => {
    setPendingDraft(null);
    setDragStart(null);
    setDragCurrent(null);
    setComment("");
    setWebsiteScroll({ scrollX: 0, scrollY: 0 });
    setOverlayInteractive(true);
  }, [screenshot.id, screenshot.livePreviewUrl]);

  const handleWebsiteScrollChange = (nextScroll: { scrollX: number; scrollY: number }) => {
    setWebsiteScroll(nextScroll);
    controlledOnWebsiteScrollChange?.(nextScroll);
  };

  const buildMediaAnchor = () => ({
    timestampSec: isVideo ? Math.round(currentTimeSec) : undefined,
    pageNumber: isPdf ? activePage : undefined,
    websiteUrl: isWebsite ? screenshot.livePreviewUrl : undefined,
    websiteViewport: isWebsite ? websiteViewport : undefined,
    scrollX: isWebsite ? websiteScroll.scrollX : undefined,
    scrollY: isWebsite ? websiteScroll.scrollY : undefined,
  });

  const getRelativePercent = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 50, y: 50 };
    const x = Math.max(2, Math.min(98, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(2, Math.min(98, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, textarea, form, input, a")) return;
    const coords = getRelativePercent(e.clientX, e.clientY);

    if (tool === "pin") {
      setPendingDraft({
        shape: "pin",
        x: coords.x,
        y: coords.y,
        ...buildMediaAnchor(),
      });
      setComment("");
      return;
    }

    setDragStart(coords);
    setDragCurrent(coords);
    setPendingDraft(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tool !== "region" || !dragStart) return;
    setDragCurrent(getRelativePercent(e.clientX, e.clientY));
  };

  const handlePointerUp = () => {
    if (tool !== "region" || !dragStart || !dragCurrent) return;
    const x = Math.min(dragStart.x, dragCurrent.x);
    const y = Math.min(dragStart.y, dragCurrent.y);
    const width = Math.max(6, Math.abs(dragCurrent.x - dragStart.x));
    const height = Math.max(6, Math.abs(dragCurrent.y - dragStart.y));

    setPendingDraft({
      shape: "region",
      x,
      y,
      width,
      height,
      ...buildMediaAnchor(),
    });
    setDragStart(null);
    setDragCurrent(null);
    setComment("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingDraft || !comment.trim()) return;
    onCreateAnnotation({ ...pendingDraft, comment: comment.trim() });
    setPendingDraft(null);
    setComment("");
  };

  const activeRect =
    dragStart && dragCurrent
      ? {
          x: Math.min(dragStart.x, dragCurrent.x),
          y: Math.min(dragStart.y, dragCurrent.y),
          width: Math.abs(dragCurrent.x - dragStart.x),
          height: Math.abs(dragCurrent.y - dragStart.y),
        }
      : null;

  // For multi-page PDFs, display pins anchored to the currently viewed page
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
            variant={tool === "pin" ? "default" : "outline"}
            onClick={() => {
              setTool("pin");
              setPendingDraft(null);
              if (isWebsite) setOverlayInteractive(true);
            }}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Pin Point</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tool === "region" ? "default" : "outline"}
            onClick={() => {
              setTool("region");
              setPendingDraft(null);
              if (isWebsite) setOverlayInteractive(true);
            }}
          >
            <CircleDot className="h-3.5 w-3.5" />
            <span>Draw Circle / Region</span>
          </Button>
        </div>

        <p className="text-xs text-[var(--br-text-secondary)]">
          {isVideo
            ? `Scrub or pause at any moment (${formatTimestamp(currentTimeSec)}) and click to pin timestamped feedback.`
            : isPdf
              ? `Viewing Page ${activePage} — click anywhere to pin page-anchored feedback.`
              : isWebsite
                ? overlayInteractive
                  ? "Annotation Mode active — click or drag over the embedded website to place feedback pins."
                  : "Browse Mode active — interact with the embedded website, then switch to Annotation Mode to place pins."
                : tool === "pin"
                  ? "Click anywhere on the deliverable preview to drop a feedback pin."
                  : "Click and drag across the preview to highlight a region or circle."}
        </p>
      </div>

      <MediaPreviewSurface
        media={screenshot}
        annotations={annotations}
        activePage={activePage}
        onPageChange={setActivePage}
        currentTimeSec={currentTimeSec}
        onTimeChange={setCurrentTimeSec}
        websiteViewport={websiteViewport}
        onWebsiteViewportChange={setWebsiteViewport}
        websiteScrollTop={controlledWebsiteScrollTop}
        onWebsiteScrollChange={handleWebsiteScrollChange}
        overlayInteractive={overlayInteractive}
        onToggleOverlayInteractive={setOverlayInteractive}
        stageRef={containerRef}
        onStagePointerDown={handlePointerDown}
        onStagePointerMove={handlePointerMove}
        onStagePointerUp={handlePointerUp}
        stageClassName={
          overlayInteractive
            ? tool === "pin"
              ? "cursor-crosshair"
              : "cursor-cell"
            : undefined
        }
      >
        {visibleAnnotations.map((ann) => {
          const dimmedVideoPin =
            isVideo &&
            typeof ann.timestampSec === "number" &&
            selectedAnnotationId !== ann.id &&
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
                selected={selectedAnnotationId === ann.id}
                onSelect={onSelectAnnotation}
              />
            </div>
          );
        })}

        {activeRect && (
          <div
            style={{
              left: `${activeRect.x}%`,
              top: `${activeRect.y}%`,
              width: `${activeRect.width}%`,
              height: `${activeRect.height}%`,
            }}
            className="pointer-events-none absolute rounded-full border-2 border-dashed border-[#3478C8] bg-[#3478C8]/15"
          />
        )}

        {pendingDraft && (
          <div
            style={
              pendingDraft.shape === "pin"
                ? {
                    left: `${pendingDraft.x}%`,
                    top: `${pendingDraft.y}%`,
                  }
                : {
                    left: `${pendingDraft.x}%`,
                    top: `${pendingDraft.y}%`,
                    width: `${pendingDraft.width}%`,
                    height: `${pendingDraft.height}%`,
                  }
            }
            className={cn(
              "pointer-events-none absolute border-2 border-[#5DAA79] bg-[#5DAA79]/20",
              pendingDraft.shape === "pin"
                ? "-translate-x-1/2 -translate-y-1/2 h-7 w-7 rounded-full"
                : "rounded-full"
            )}
          />
        )}
      </MediaPreviewSurface>

      {pendingDraft && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[var(--br-accent)]/40 bg-[var(--br-surface)] p-4 space-y-3 shadow-exec-md"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[var(--br-accent)] tabular-nums">
              New {pendingDraft.shape === "pin" ? "Point Pin" : "Circle Region"} Annotation at (
              {pendingDraft.x.toFixed(0)}%, {pendingDraft.y.toFixed(0)}%)
              {typeof pendingDraft.timestampSec === "number"
                ? ` · @ ${formatTimestamp(pendingDraft.timestampSec)}`
                : ""}
              {typeof pendingDraft.pageNumber === "number"
                ? ` · Page ${pendingDraft.pageNumber}`
                : ""}
              {pendingDraft.websiteViewport
                ? ` · ${pendingDraft.websiteViewport.charAt(0).toUpperCase()}${pendingDraft.websiteViewport.slice(1)}`
                : ""}
              {typeof pendingDraft.scrollY === "number" && pendingDraft.scrollY > 0
                ? ` · Scroll ${pendingDraft.scrollY}px`
                : ""}
            </p>
            <button
              type="button"
              onClick={() => setPendingDraft(null)}
              className="rounded-md p-1 text-[var(--br-muted)] hover:bg-[var(--br-surface-alt)] hover:text-[var(--br-text)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Explain the requested change clearly (AI will draft an interpretation suggestion for specialist review)..."
            rows={3}
            autoFocus
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPendingDraft(null)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={!comment.trim()}>
              <Send className="h-3.5 w-3.5" />
              <span>Post Annotation</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
