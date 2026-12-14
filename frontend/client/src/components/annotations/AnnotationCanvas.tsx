"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CircleDot,
  Eye,
  EyeOff,
  Hand,
  MapPin,
  Send,
  Square,
  Tag,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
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
import {
  AnnotationPriority,
  AnnotationRegionStyle,
  AnnotationShape,
  ReviewScreenshot,
  VisualAnnotation,
} from "@/types";
import { cn, formatTimestamp } from "@/lib/utils";

type CanvasTool = "browse" | "pin" | "box" | "circle";

interface PendingDraft {
  shape: AnnotationShape;
  regionStyle?: AnnotationRegionStyle;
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
  onCreateAnnotation: (
    draft: PendingDraft & {
      comment: string;
      pinColor?: string;
      priority?: AnnotationPriority;
      categoryTag?: string;
    }
  ) => void;
  activePage?: number;
  onPageChange?: (page: number) => void;
  currentTimeSec?: number;
  onTimeChange?: (sec: number) => void;
  websiteViewport?: WebsiteViewportMode;
  onWebsiteViewportChange?: (viewport: WebsiteViewportMode) => void;
  websiteScrollTop?: number;
  onWebsiteScrollChange?: (scroll: { scrollX: number; scrollY: number }) => void;
}

const PIN_COLOR_SWATCHES = [
  { color: "#8B9CFF", label: "Indigo" },
  { color: "#A78BFA", label: "Violet" },
  { color: "#FBBF24", label: "Amber" },
  { color: "#FB7185", label: "Rose" },
  { color: "#34D399", label: "Emerald" },
];

const CATEGORY_TAGS = [
  "UI / Visual",
  "Copy / Content",
  "Layout / Spacing",
  "UX Flow",
  "Bug / Fix",
  "Question",
];

const QUICK_COMMENT_CHIPS = [
  "Increase contrast for readability",
  "Adjust spacing & alignment here",
  "Update copy text in this section",
  "Check mobile responsiveness here",
];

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

  // Start in "browse" mode so clicking/scrolling on PDFs, images, or websites NEVER drops accidental pins
  const [tool, setTool] = useState<CanvasTool>("browse");
  const [stayInAnnotateMode, setStayInAnnotateMode] = useState(false);
  const [showPins, setShowPins] = useState(true);
  const [zoomPercent, setZoomPercent] = useState(100);

  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);
  const [pendingDraft, setPendingDraft] = useState<PendingDraft | null>(null);
  const [comment, setComment] = useState("");
  const [draftColor, setDraftColor] = useState("#8B9CFF");
  const [draftPriority, setDraftPriority] = useState<AnnotationPriority>("medium");
  const [draftCategoryTag, setDraftCategoryTag] = useState("UI / Visual");

  const [internalPage, setInternalPage] = useState(1);
  const [internalTimeSec, setInternalTimeSec] = useState(0);
  const [internalWebsiteViewport, setInternalWebsiteViewport] =
    useState<WebsiteViewportMode>("desktop");
  const [websiteScroll, setWebsiteScroll] = useState({ scrollX: 0, scrollY: 0 });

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
  const supportsZoom = !isWebsite && !isVideo;

  // Scroll selected pin smoothly into center of viewport whenever selectedAnnotationId changes
  useEffect(() => {
    if (!selectedAnnotationId) return;
    const timer = window.setTimeout(() => {
      const el = containerRef.current?.querySelector(
        `[data-annotation-id="${selectedAnnotationId}"]`
      );
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [selectedAnnotationId, activePage]);

  // Annotation capture is ONLY active when user explicitly chooses Pin / Box / Circle
  const overlayInteractive = tool !== "browse";

  // Clear pending drafts & reset safely to Browse mode when switching deliverables
  useEffect(() => {
    setTool("browse");
    setPendingDraft(null);
    setDragStart(null);
    setDragCurrent(null);
    setComment("");
    setZoomPercent(100);
    setWebsiteScroll({ scrollX: 0, scrollY: 0 });
  }, [screenshot.id, screenshot.livePreviewUrl]);

  // Allow Esc key to cancel draft and return safely to Browse mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPendingDraft(null);
        setDragStart(null);
        setDragCurrent(null);
        setTool("browse");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 50, y: 50 };
    const x = Math.max(2, Math.min(98, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(2, Math.min(98, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only primary mouse/touch button and ONLY when an annotation tool is selected
    if (tool === "browse") return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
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
    if ((tool !== "box" && tool !== "circle") || !dragStart) return;
    setDragCurrent(getRelativePercent(e.clientX, e.clientY));
  };

  const handlePointerUp = () => {
    if ((tool !== "box" && tool !== "circle") || !dragStart || !dragCurrent) return;
    const x = Math.min(dragStart.x, dragCurrent.x);
    const y = Math.min(dragStart.y, dragCurrent.y);
    const width = Math.max(6, Math.abs(dragCurrent.x - dragStart.x));
    const height = Math.max(6, Math.abs(dragCurrent.y - dragStart.y));

    setPendingDraft({
      shape: "region",
      regionStyle: tool === "box" ? "box" : "circle",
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
    onCreateAnnotation({
      ...pendingDraft,
      comment: comment.trim(),
      pinColor: draftColor,
      priority: draftPriority,
      categoryTag: draftCategoryTag,
    });
    setPendingDraft(null);
    setComment("");
    if (!stayInAnnotateMode) {
      setTool("browse");
    }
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
      {/* Studio Annotation Toolbar */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] px-3.5 py-2.5 shadow-exec">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={tool === "browse" ? "default" : "outline"}
              onClick={() => {
                setTool("browse");
                setPendingDraft(null);
                setDragStart(null);
                setDragCurrent(null);
              }}
              className="h-8 px-2.5 text-xs"
            >
              <Hand className="h-3.5 w-3.5" />
              <span>Browse / Scroll</span>
            </Button>

            <span className="h-5 w-px bg-[var(--br-border)] mx-0.5 hidden sm:inline-block" />

            <Button
              type="button"
              size="sm"
              variant={tool === "pin" ? "default" : "outline"}
              onClick={() => {
                setTool((t) => (t === "pin" ? "browse" : "pin"));
                setPendingDraft(null);
              }}
              className="h-8 px-2.5 text-xs"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Pin Point</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant={tool === "box" ? "default" : "outline"}
              onClick={() => {
                setTool((t) => (t === "box" ? "browse" : "box"));
                setPendingDraft(null);
              }}
              className="h-8 px-2.5 text-xs"
            >
              <Square className="h-3.5 w-3.5" />
              <span>Highlight Box</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant={tool === "circle" ? "default" : "outline"}
              onClick={() => {
                setTool((t) => (t === "circle" ? "browse" : "circle"));
                setPendingDraft(null);
              }}
              className="h-8 px-2.5 text-xs"
            >
              <CircleDot className="h-3.5 w-3.5" />
              <span>Draw Circle</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {supportsZoom && (
              <div className="inline-flex items-center rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-0.5">
                <button
                  type="button"
                  onClick={() => setZoomPercent((z) => Math.max(75, z - 25))}
                  disabled={zoomPercent <= 75}
                  title="Zoom out"
                  className="rounded p-1 text-[var(--br-text-secondary)] hover:text-[var(--br-text)] disabled:opacity-40"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomPercent(100)}
                  title="Reset zoom to 100%"
                  className="px-1.5 font-mono text-[11px] font-semibold text-[var(--br-text)] tabular-nums"
                >
                  {zoomPercent}%
                </button>
                <button
                  type="button"
                  onClick={() => setZoomPercent((z) => Math.min(150, z + 25))}
                  disabled={zoomPercent >= 150}
                  title="Zoom in"
                  className="rounded p-1 text-[var(--br-text-secondary)] hover:text-[var(--br-text)] disabled:opacity-40"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setShowPins((v) => !v)}
              className="h-8 px-2.5 text-xs"
              title={showPins ? "Hide pins on canvas" : "Show pins on canvas"}
            >
              {showPins ? (
                <>
                  <Eye className="h-3.5 w-3.5 text-[#8B9CFF]" />
                  <span>Pins ({visibleAnnotations.length})</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-[var(--br-muted)]" />
                  <span>Hidden ({visibleAnnotations.length})</span>
                </>
              )}
            </Button>

            {overlayInteractive && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] px-2.5 py-1 text-[11px] text-[var(--br-text-secondary)]">
                <input
                  type="checkbox"
                  checked={stayInAnnotateMode}
                  onChange={(e) => setStayInAnnotateMode(e.target.checked)}
                  className="accent-[#8B9CFF]"
                />
                <span>Keep Annotating</span>
              </label>
            )}
          </div>
        </div>

        <p className="text-[11px] text-[var(--br-text-secondary)] border-t border-[var(--br-border)] pt-2">
          {tool === "browse" ? (
            <>
              <strong className="text-[#34D399]">Browse / Scroll Mode:</strong> Freely scroll or inspect the{" "}
              {isPdf ? `PDF (Page ${activePage})` : isWebsite ? "website" : isVideo ? `video (${formatTimestamp(currentTimeSec)})` : "image"} without placing pins. Click{" "}
              <strong className="text-[var(--br-text)]">Pin Point</strong>,{" "}
              <strong className="text-[var(--br-text)]">Highlight Box</strong>, or{" "}
              <strong className="text-[var(--br-text)]">Draw Circle</strong> when ready to annotate.
            </>
          ) : tool === "pin" ? (
            <>
              <strong className="text-[#8B9CFF]">Pin Mode Active:</strong> Click anywhere on the deliverable to place a pin (press <kbd className="rounded bg-white/10 px-1">Esc</kbd> to cancel).
            </>
          ) : (
            <>
          <strong className="text-[#8B9CFF]">
                {tool === "box" ? "Box Highlight" : "Circle Callout"} Mode Active:
              </strong>{" "}
              Click and drag across the target area to highlight it (press <kbd className="rounded bg-white/10 px-1">Esc</kbd> to cancel).
            </>
          )}
        </p>

        {annotations.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--br-border)] pt-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--br-muted)] mr-1">
              Jump to pin:
            </span>
            {annotations.map((ann) => {
              const isSel = selectedAnnotationId === ann.id;
              return (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => {
                    if (typeof ann.pageNumber === "number") {
                      setActivePage(ann.pageNumber);
                    }
                    if (typeof ann.timestampSec === "number") {
                      setCurrentTimeSec(ann.timestampSec);
                    }
                    onSelectAnnotation(ann.id);
                    window.setTimeout(() => {
                      const el = containerRef.current?.querySelector(
                        `[data-annotation-id="${ann.id}"]`
                      );
                      if (el instanceof HTMLElement) {
                        el.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                          inline: "center",
                        });
                      }
                    }, 80);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums transition-colors",
                    isSel
                      ? "border-[#8B9CFF] bg-[#8B9CFF]/20 text-[#F4F6FC]"
                      : "border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text-secondary)] hover:border-[#8B9CFF]/50 hover:text-[var(--br-text)]"
                  )}
                >
                  <span>#{ann.indexNumber}</span>
                  {typeof ann.pageNumber === "number" && (
                    <span className="opacity-75">· P{ann.pageNumber}</span>
                  )}
                  {typeof ann.timestampSec === "number" && (
                    <span className="opacity-75">· {formatTimestamp(ann.timestampSec)}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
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
        zoomPercent={zoomPercent}
        overlayInteractive={overlayInteractive}
        onToggleOverlayInteractive={(next) =>
          setTool(next ? "pin" : "browse")
        }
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
        {showPins &&
          visibleAnnotations.map((ann) => {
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
              borderColor: draftColor,
              backgroundColor: `${draftColor}22`,
            }}
            className={cn(
              "pointer-events-none absolute border-2 border-dashed",
              tool === "box" ? "rounded-xl" : "rounded-full"
            )}
          />
        )}

        {pendingDraft && (
          <div
            style={
              pendingDraft.shape === "pin"
                ? {
                    left: `${pendingDraft.x}%`,
                    top: `${pendingDraft.y}%`,
                    borderColor: draftColor,
                    backgroundColor: `${draftColor}33`,
                  }
                : {
                    left: `${pendingDraft.x}%`,
                    top: `${pendingDraft.y}%`,
                    width: `${pendingDraft.width}%`,
                    height: `${pendingDraft.height}%`,
                    borderColor: draftColor,
                    backgroundColor: `${draftColor}24`,
                  }
            }
            className={cn(
              "pointer-events-none absolute border-2",
              pendingDraft.shape === "pin"
                ? "-translate-x-1/2 -translate-y-1/2 h-7 w-7 rounded-full"
                : pendingDraft.regionStyle === "box"
                  ? "rounded-xl"
                  : "rounded-full"
            )}
          />
        )}
      </MediaPreviewSurface>

      {/* Pro Annotation Composer Card */}
      {pendingDraft && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[var(--br-accent)]/45 bg-[var(--br-surface)] p-4 space-y-3.5 shadow-exec-md"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[var(--br-accent)] tabular-nums">
              New{" "}
              {pendingDraft.shape === "pin"
                ? "Point Pin"
                : pendingDraft.regionStyle === "box"
                  ? "Highlight Box"
                  : "Circle Region"}{" "}
              at ({pendingDraft.x.toFixed(0)}%, {pendingDraft.y.toFixed(0)}%)
              {typeof pendingDraft.timestampSec === "number"
                ? ` · @ ${formatTimestamp(pendingDraft.timestampSec)}`
                : ""}
              {typeof pendingDraft.pageNumber === "number"
                ? ` · Page ${pendingDraft.pageNumber}`
                : ""}
              {pendingDraft.websiteViewport
                ? ` · ${pendingDraft.websiteViewport.charAt(0).toUpperCase()}${pendingDraft.websiteViewport.slice(1)}`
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

          {/* Category Tag, Priority & Pin Color */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#080D1A]/55 px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--br-muted)] mr-1">
                <Tag className="h-3 w-3" />
                Tag:
              </span>
              {CATEGORY_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setDraftCategoryTag(tag)}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors",
                    draftCategoryTag === tag
                      ? "border-[#8B9CFF] bg-[#8B9CFF]/20 text-[#F4F6FC]"
                      : "border-white/[0.1] text-[#929DB3] hover:text-[#F4F6FC]"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--br-muted)] mr-1">
                  Priority:
                </span>
                {(["low", "medium", "high"] as AnnotationPriority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDraftPriority(p)}
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase transition-colors",
                      draftPriority === p
                        ? p === "high"
                          ? "border-[#FB7185] bg-[#FB7185]/20 text-[#FDA4AF]"
                          : p === "medium"
                            ? "border-[#FBBF24] bg-[#FBBF24]/20 text-[#FDE68A]"
                            : "border-[#34D399] bg-[#34D399]/20 text-[#A7F3D0]"
                        : "border-white/[0.1] text-[#929DB3]"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                {PIN_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.color}
                    type="button"
                    title={sw.label}
                    onClick={() => setDraftColor(sw.color)}
                    style={{ backgroundColor: sw.color }}
                    className={cn(
                      "h-4 w-4 rounded-full border-2 transition-transform",
                      draftColor === sw.color
                        ? "border-white scale-115"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Describe the change or feedback for this pinned spot..."
            rows={3}
            autoFocus
          />

          {/* Quick Review Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-[var(--br-muted)]">Quick insert:</span>
            {QUICK_COMMENT_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() =>
                  setComment((prev) =>
                    prev.trim() ? `${prev.trim()} — ${chip}` : chip
                  )
                }
                className="rounded-full border border-white/[0.10] bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-[#B4C0FF] hover:border-[#8B9CFF]/50 hover:bg-[#8B9CFF]/10"
              >
                + {chip}
              </button>
            ))}
          </div>

          <div className="flex justify-end gap-2">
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
              <span>Save Annotation</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
