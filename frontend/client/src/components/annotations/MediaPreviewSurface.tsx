"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Film,
  Gauge,
  Globe,
  Hand,
  Image as ImageIcon,
  Info,
  Loader2,
  Maximize2,
  Monitor,
  MousePointerClick,
  Pause,
  Play,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Tablet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PdfCanvasRenderer } from "@/components/annotations/PdfCanvasRenderer";
import { ReviewMediaKind, ReviewScreenshot, VisualAnnotation } from "@/types";
import { cn, formatTimestamp } from "@/lib/utils";
import {
  WebsiteEmbedCheckResult,
  WebsiteEmbedStatus,
  WebsiteViewportMode,
  validateWebsitePreviewUrl,
} from "@/lib/websitePreview";

export type { WebsiteViewportMode };

export const VIDEO_PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
export type VideoPlaybackSpeed = (typeof VIDEO_PLAYBACK_SPEEDS)[number];

export function getMediaKindLabel(kind?: ReviewMediaKind): string {
  switch (kind) {
    case "pdf":
    case "preview-file":
      return "PDF Document";
    case "video":
      return "Video Walkthrough";
    case "website":
      return "Website Preview";
    case "image":
    case "screenshot":
    default:
      return "Image / Screenshot";
  }
}

export function isPdfMedia(media: ReviewScreenshot): boolean {
  return (
    media.kind === "pdf" ||
    media.kind === "preview-file" ||
    Boolean(media.pdfPages?.length) ||
    Boolean(media.mediaUrl?.startsWith("data:application/pdf"))
  );
}

export function isVideoMedia(media: ReviewScreenshot): boolean {
  return (
    media.kind === "video" ||
    Boolean(media.videoChapters?.length) ||
    Boolean(media.mediaUrl?.startsWith("data:video/"))
  );
}

export function isWebsiteMedia(media: ReviewScreenshot): boolean {
  return media.kind === "website";
}

interface MediaPreviewSurfaceProps {
  media: ReviewScreenshot;
  annotations?: VisualAnnotation[];
  activePage: number;
  onPageChange: (page: number) => void;
  currentTimeSec: number;
  onTimeChange: (sec: number) => void;
  websiteViewport?: WebsiteViewportMode;
  onWebsiteViewportChange?: (viewport: WebsiteViewportMode) => void;
  /** Controlled website preview container scroll offset (px) */
  websiteScrollTop?: number;
  onWebsiteScrollChange?: (scroll: { scrollX: number; scrollY: number }) => void;
  /** Zoom percentage (75–150) for image & structured PDF stages */
  zoomPercent?: number;
  /** True = Annotation Mode (overlay intercepts clicks); False = Browse Mode (interact with embedded page/PDF) */
  overlayInteractive?: boolean;
  onToggleOverlayInteractive?: (interactive: boolean) => void;
  /** Notifies parent whether a website deliverable is currently rendering an embeddable iframe */
  onWebsiteEmbedStateChange?: (status: WebsiteEmbedStatus) => void;
  stageRef?: React.RefObject<HTMLDivElement | null>;
  onStagePointerDown?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onStagePointerMove?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onStagePointerUp?: () => void;
  stageClassName?: string;
  children?: React.ReactNode;
}

export function MediaPreviewSurface({
  media,
  annotations = [],
  activePage,
  onPageChange,
  currentTimeSec,
  onTimeChange,
  websiteViewport = "desktop",
  onWebsiteViewportChange,
  websiteScrollTop,
  onWebsiteScrollChange,
  zoomPercent = 100,
  overlayInteractive = false,
  onToggleOverlayInteractive,
  onWebsiteEmbedStateChange,
  stageRef,
  onStagePointerDown,
  onStagePointerMove,
  onStagePointerUp,
  stageClassName,
  children,
}: MediaPreviewSurfaceProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const websiteScrollContainerRef = useRef<HTMLDivElement>(null);
  const playbackRateRef = useRef<VideoPlaybackSpeed>(1);
  const lastReportedVideoTimeRef = useRef<number | null>(null);
  const lastSyncedExternalTimeRef = useRef<number>(currentTimeSec);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<VideoPlaybackSpeed>(1);
  const [nativeDurationSec, setNativeDurationSec] = useState<number | null>(null);
  const [embedCheckStatus, setEmbedCheckStatus] = useState<WebsiteEmbedStatus>("checking");
  const [embedCheckResult, setEmbedCheckResult] = useState<WebsiteEmbedCheckResult | null>(
    null
  );
  const [embedRetryCount, setEmbedRetryCount] = useState(0);
  const [forceAttemptDirectEmbed, setForceAttemptDirectEmbed] = useState(false);
  const [detectedPdfPages, setDetectedPdfPages] = useState<number | null>(null);
  const [websiteCanvasHeight, setWebsiteCanvasHeight] = useState<number>(2200);

  const isPdf = isPdfMedia(media);
  const isVideo = isVideoMedia(media);
  const isWebsite = isWebsiteMedia(media);

  const hasUploadedPdf = Boolean(
    media.mediaUrl &&
      (media.mediaUrl.startsWith("data:application/pdf") ||
        media.mediaUrl.toLowerCase().endsWith(".pdf"))
  );
  const hasNativeVideo = Boolean(
    media.mediaUrl &&
      (media.mediaUrl.startsWith("data:video/") ||
        media.mediaUrl.startsWith("blob:") ||
        /\.(mp4|webm)(\?|$)/i.test(media.mediaUrl))
  );

  const totalPages = Math.max(
    1,
    detectedPdfPages || media.pdfPages?.length || media.pageCount || 1
  );
  const clampedPage = Math.min(Math.max(1, activePage), totalPages);
  const currentPdfPage =
    media.pdfPages?.find((p) => p.pageNumber === clampedPage) ||
    media.pdfPages?.[clampedPage - 1];

  const durationSec = Math.max(
    1,
    Math.round(
      nativeDurationSec && Number.isFinite(nativeDurationSec) && nativeDurationSec > 0
        ? nativeDurationSec
        : media.durationSec || 45
    )
  );
  const chapters = media.videoChapters || [];
  const activeChapter =
    chapters.reduce((acc, chapter) => {
      if (chapter.timestampSec <= currentTimeSec) return chapter;
      return acc;
    }, chapters[0]) || null;

  const submittedWebsiteUrl = media.livePreviewUrl?.trim() || "";
  const websiteUrlCheck = isWebsite
    ? validateWebsitePreviewUrl(submittedWebsiteUrl)
    : { valid: false, normalizedUrl: undefined, reason: undefined };
  const validatedWebsiteUrl = websiteUrlCheck.valid
    ? websiteUrlCheck.normalizedUrl || submittedWebsiteUrl
    : "";

  const applyPlaybackRateToVideo = useCallback((rate: VideoPlaybackSpeed) => {
    const video = videoRef.current;
    if (!video) return;
    if (!Number.isFinite(rate) || rate <= 0) return;
    video.defaultPlaybackRate = rate;
    if (Math.abs(video.playbackRate - rate) > 0.001) {
      video.playbackRate = rate;
    }
  }, []);

  const handlePlaybackRateChange = useCallback(
    (nextRate: VideoPlaybackSpeed) => {
      playbackRateRef.current = nextRate;
      setPlaybackRate(nextRate);
      // Apply immediately without touching video.currentTime so position is preserved
      applyPlaybackRateToVideo(nextRate);
    },
    [applyPlaybackRateToVideo]
  );

  // Reset playback speed, duration, and transient website embed state when switching deliverables
  useEffect(() => {
    setIsPlaying(false);
    playbackRateRef.current = 1;
    setPlaybackRate(1);
    setNativeDurationSec(null);
    lastReportedVideoTimeRef.current = null;
    lastSyncedExternalTimeRef.current = 0;
    if (videoRef.current) {
      videoRef.current.defaultPlaybackRate = 1;
      videoRef.current.playbackRate = 1;
    }
    setForceAttemptDirectEmbed(false);
    setDetectedPdfPages(null);
    setWebsiteCanvasHeight(2200);
    if (websiteScrollContainerRef.current) {
      websiteScrollContainerRef.current.scrollTop = 0;
      websiteScrollContainerRef.current.scrollLeft = 0;
    }
  }, [media.id, media.mediaUrl, validatedWebsiteUrl]);

  // Keep HTMLVideoElement playbackRate synced with selected speed across renders and source changes
  useEffect(() => {
    if (!hasNativeVideo) return;
    applyPlaybackRateToVideo(playbackRate);
  }, [hasNativeVideo, playbackRate, media.id, media.mediaUrl, applyPlaybackRateToVideo]);

  // Run honest server-side framing header compatibility check for website deliverables
  useEffect(() => {
    if (!isWebsite) return;

    if (!websiteUrlCheck.valid || !validatedWebsiteUrl) {
      setEmbedCheckStatus("invalid");
      setEmbedCheckResult({
        embedStatus: "invalid",
        submittedUrl: submittedWebsiteUrl,
        reason: websiteUrlCheck.reason || "Invalid website URL.",
      });
      onWebsiteEmbedStateChange?.("invalid");
      return;
    }

    const controller = new AbortController();
    setEmbedCheckStatus("checking");
    setEmbedCheckResult(null);
    onWebsiteEmbedStateChange?.("checking");

    const runCheck = async () => {
      try {
        const res = await fetch(
          `/api/website-preview/check?url=${encodeURIComponent(validatedWebsiteUrl)}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );
        const data = (await res.json()) as WebsiteEmbedCheckResult;
        if (controller.signal.aborted) return;

        setEmbedCheckResult(data);
        setEmbedCheckStatus(data.embedStatus);
        onWebsiteEmbedStateChange?.(data.embedStatus);
      } catch (err) {
        if (controller.signal.aborted) return;
        const fallback: WebsiteEmbedCheckResult = {
          embedStatus: "unknown",
          submittedUrl: validatedWebsiteUrl,
          reason:
            err instanceof Error
              ? `Compatibility check failed (${err.message}). If the frame appears blank, open the website in a new tab.`
              : "Compatibility check could not complete. If the frame appears blank, open the website in a new tab.",
        };
        setEmbedCheckResult(fallback);
        setEmbedCheckStatus("unknown");
        onWebsiteEmbedStateChange?.("unknown");
      }
    };

    void runCheck();

    return () => {
      controller.abort();
    };
  }, [
    isWebsite,
    media.id,
    validatedWebsiteUrl,
    submittedWebsiteUrl,
    websiteUrlCheck.valid,
    websiteUrlCheck.reason,
    embedRetryCount,
    onWebsiteEmbedStateChange,
  ]);

  // Programmatically restore website container scroll position when selecting a website annotation
  useEffect(() => {
    if (!isWebsite || typeof websiteScrollTop !== "number") return;
    const container = websiteScrollContainerRef.current;
    if (!container) return;
    if (Math.abs(container.scrollTop - websiteScrollTop) > 4) {
      container.scrollTo({ top: websiteScrollTop, behavior: "smooth" });
    }
  }, [isWebsite, websiteScrollTop]);

  // Simulated chapter-based video playback timer when no native HTML5 video file is uploaded
  useEffect(() => {
    if (!isVideo || hasNativeVideo || !isPlaying) return;
    const stepMs = Math.max(250, Math.round(1000 / playbackRate));
    const interval = window.setInterval(() => {
      onTimeChange(currentTimeSec + 1 >= durationSec ? 0 : currentTimeSec + 1);
    }, stepMs);
    return () => window.clearInterval(interval);
  }, [isVideo, hasNativeVideo, isPlaying, playbackRate, currentTimeSec, durationSec, onTimeChange]);

  // Sync external seek requests (e.g. clicking an annotation timestamp in the sidebar) into native HTML5 <video>
  // without interfering with normal playback at high speeds or speed-change re-renders.
  useEffect(() => {
    if (!hasNativeVideo || !videoRef.current) return;
    const prevExternal = lastSyncedExternalTimeRef.current;
    lastSyncedExternalTimeRef.current = currentTimeSec;
    if (currentTimeSec === prevExternal) return;
    if (lastReportedVideoTimeRef.current === currentTimeSec) return;
    if (Math.abs(videoRef.current.currentTime - currentTimeSec) > 0.25) {
      videoRef.current.currentTime = currentTimeSec;
    }
    applyPlaybackRateToVideo(playbackRateRef.current);
  }, [hasNativeVideo, currentTimeSec, applyPlaybackRateToVideo]);

  const seekVideoTo = useCallback(
    (targetSec: number) => {
      const clamped = Math.min(Math.max(0, targetSec), durationSec);
      lastReportedVideoTimeRef.current = null;
      lastSyncedExternalTimeRef.current = clamped;
      if (hasNativeVideo && videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = clamped;
        applyPlaybackRateToVideo(playbackRateRef.current);
      }
      setIsPlaying(false);
      onTimeChange(clamped);
    },
    [applyPlaybackRateToVideo, durationSec, hasNativeVideo, onTimeChange]
  );

  const togglePlay = () => {
    if (hasNativeVideo && videoRef.current) {
      applyPlaybackRateToVideo(playbackRateRef.current);
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleRequestFullscreen = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.();
      return;
    }
    if (typeof video.requestFullscreen === "function") {
      void video.requestFullscreen();
    }
  }, []);

  const handleWebsiteScroll = useCallback(() => {
    if (!websiteScrollContainerRef.current || !onWebsiteScrollChange) return;
    onWebsiteScrollChange({
      scrollX: Math.round(websiteScrollContainerRef.current.scrollLeft),
      scrollY: Math.round(websiteScrollContainerRef.current.scrollTop),
    });
  }, [onWebsiteScrollChange]);

  const websiteWidthClass =
    websiteViewport === "mobile"
      ? "max-w-[390px] mx-auto"
      : websiteViewport === "tablet"
        ? "max-w-[768px] mx-auto"
        : "w-full";

  const canRenderWebsiteIframe =
    isWebsite &&
    websiteUrlCheck.valid &&
    Boolean(validatedWebsiteUrl) &&
    (embedCheckStatus === "allowed" ||
      embedCheckStatus === "unknown" ||
      (embedCheckStatus === "unreachable" && forceAttemptDirectEmbed));

  const videoAnnotationTimes = isVideo
    ? annotations
        .filter((a) => typeof a.timestampSec === "number")
        .map((a) => ({
          id: a.id,
          indexNumber: a.indexNumber,
          timestampSec: a.timestampSec ?? 0,
        }))
    : [];

  return (
    <div className="space-y-2.5">
      {/* PDF contextual header bar */}
      {isPdf && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] px-3.5 py-2 shadow-exec">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--br-text)]">
            <FileText className="h-3.5 w-3.5 text-[#3478C8]" />
            <span>PDF Deliverable</span>
            <Badge variant="secondary" className="tabular-nums text-[10px]">
              Page {clampedPage} of {totalPages}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {totalPages > 1 && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={clampedPage <= 1}
                  onClick={() => onPageChange(Math.max(1, clampedPage - 1))}
                  className="h-7 px-2 text-xs"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={clampedPage >= totalPages}
                  onClick={() => onPageChange(Math.min(totalPages, clampedPage + 1))}
                  className="h-7 px-2 text-xs"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </>
            )}

            {hasUploadedPdf && onToggleOverlayInteractive && (
              <Button
                type="button"
                size="sm"
                variant={overlayInteractive ? "default" : "outline"}
                onClick={() => onToggleOverlayInteractive(!overlayInteractive)}
                className="h-7 px-2.5 text-xs"
              >
                {overlayInteractive ? (
                  <>
                    <MousePointerClick className="h-3.5 w-3.5" />
                    <span>Annotate Active · Click Done to Scroll</span>
                  </>
                ) : (
                  <>
                    <Hand className="h-3.5 w-3.5" />
                    <span>Scroll PDF Mode</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Website contextual header bar */}
      {isWebsite && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] px-3.5 py-2 shadow-exec">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Globe className="h-3.5 w-3.5 shrink-0 text-[#49A8CF]" />
            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-[var(--br-border)] bg-[var(--br-surface-alt)] px-2.5 py-1 text-xs text-[var(--br-text-secondary)]">
              <span className="truncate font-mono text-[11px]">
                {validatedWebsiteUrl || submittedWebsiteUrl || "No website URL submitted"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onToggleOverlayInteractive && canRenderWebsiteIframe && (
              <div
                className="inline-flex items-center rounded-md border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-0.5"
                role="group"
                aria-label="Website interaction mode"
              >
                <button
                  type="button"
                  onClick={() => onToggleOverlayInteractive(false)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors",
                    !overlayInteractive
                      ? "bg-[var(--br-surface)] text-[var(--br-text)] shadow-xs"
                      : "text-[var(--br-muted)] hover:text-[var(--br-text)]"
                  )}
                >
                  <Hand className="h-3 w-3" />
                  <span>Browse Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleOverlayInteractive(true)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors",
                    overlayInteractive
                      ? "bg-[var(--br-accent)] text-white shadow-xs"
                      : "text-[var(--br-muted)] hover:text-[var(--br-text)]"
                  )}
                >
                  <MousePointerClick className="h-3 w-3" />
                  <span>Annotation Mode</span>
                </button>
              </div>
            )}

            {onWebsiteViewportChange && (
              <div className="inline-flex items-center rounded-md border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-0.5">
                {(
                  [
                    { id: "desktop", icon: Monitor, label: "Desktop" },
                    { id: "tablet", icon: Tablet, label: "Tablet" },
                    { id: "mobile", icon: Smartphone, label: "Mobile" },
                  ] as const
                ).map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onWebsiteViewportChange(id)}
                    title={label}
                    className={cn(
                      "inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors",
                      websiteViewport === id
                        ? "bg-[var(--br-surface)] text-[var(--br-text)] shadow-xs"
                        : "text-[var(--br-muted)] hover:text-[var(--br-text)]"
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>
            )}

              <div className="flex items-center gap-1 rounded-md border border-[var(--br-border)] bg-[var(--br-surface-alt)] px-1.5 py-0.5 text-[10px]">
                <span className="text-[var(--br-muted)]">Height:</span>
                {[900, 1800, 2800, 4000].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setWebsiteCanvasHeight(h)}
                    className={cn(
                      "rounded px-1.5 py-0.5 font-mono transition-colors",
                      websiteCanvasHeight === h
                        ? "bg-[var(--br-surface)] text-[var(--br-text)] font-semibold"
                        : "text-[var(--br-muted)] hover:text-[var(--br-text)]"
                    )}
                  >
                    {h}px
                  </button>
                ))}
              </div>

            {websiteUrlCheck.valid && validatedWebsiteUrl && (
              <Button asChild size="sm" variant="outline" className="h-7 px-2.5 text-[11px]">
                <a
                  href={validatedWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>Open Website</span>
                </a>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Main interactive stage */}
      {isWebsite ? (
        <div
          key={`${media.id}:${validatedWebsiteUrl}`}
          className={cn(
            "rounded-xl border border-[var(--br-border)] bg-[#0F172A] shadow-exec overflow-hidden",
            websiteViewport !== "desktop" && "p-4 bg-[#111827]"
          )}
        >
          <div
            className={cn(
              "overflow-hidden bg-[#1E293B]",
              websiteWidthClass,
              websiteViewport !== "desktop" &&
                "rounded-lg border border-white/15 shadow-xl"
            )}
          >
            {/* Browser chrome header showing exact submitted URL & honest status */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0F172A] px-3 py-2 text-[11px] text-slate-300">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex shrink-0 items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E06C75]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5C07B]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#98C379]" />
                </span>
                <span className="truncate font-mono text-[10px] text-slate-300">
                  {validatedWebsiteUrl || submittedWebsiteUrl || media.title}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {embedCheckStatus === "checking" && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Checking embed headers…</span>
                  </span>
                )}
                {embedCheckStatus === "allowed" && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#5DAA79]/20 px-2 py-0.5 text-[10px] font-medium text-[#8ED3A6]">
                    <span>Embed Permitted (Headers Checked)</span>
                  </span>
                )}
                {embedCheckStatus === "unknown" && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#E7AD42]/20 px-2 py-0.5 text-[10px] font-medium text-[#F5CB78]">
                    <span>Embed Unverified</span>
                  </span>
                )}
                {embedCheckStatus === "blocked" && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#D85C57]/20 px-2 py-0.5 text-[10px] font-medium text-[#F39691]">
                    <span>Embedding Restricted</span>
                  </span>
                )}
                {embedCheckStatus === "unreachable" && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#E7AD42]/20 px-2 py-0.5 text-[10px] font-medium text-[#F5CB78]">
                    <span>Check Unreachable</span>
                  </span>
                )}
              </div>
            </div>

            {/* Website Body — NEVER renders unrelated placeholder or mockup content */}
            {!websiteUrlCheck.valid ? (
              <div className="p-6 bg-[var(--br-surface)] min-h-[320px] flex items-center justify-center">
                <div className="max-w-lg w-full flex items-start gap-3 rounded-xl border border-[#D85C57]/35 bg-[#D85C57]/10 p-5 text-xs text-[var(--br-text)]">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#D85C57]" />
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-[#B83E39]">
                      Website URL Blocked by Safety Validation
                    </p>
                    <p className="text-[var(--br-text-secondary)] leading-relaxed">
                      {websiteUrlCheck.reason ||
                        "Only public http:// and https:// URLs can be previewed."}
                    </p>
                  </div>
                </div>
              </div>
            ) : embedCheckStatus === "checking" ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 bg-[var(--br-surface)] p-8 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-[var(--br-accent)]" />
                <div className="space-y-1 max-w-md">
                  <p className="text-sm font-semibold text-[var(--br-text)]">
                    Checking Website Embedding Compatibility
                  </p>
                  <p className="text-xs text-[var(--br-text-secondary)] break-all">
                    Inspecting <span className="font-mono">{validatedWebsiteUrl}</span> for{" "}
                    <span className="font-mono">X-Frame-Options</span> and{" "}
                    <span className="font-mono">CSP frame-ancestors</span> policies…
                  </p>
                </div>
              </div>
            ) : embedCheckStatus === "blocked" ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center bg-[var(--br-surface)] p-6 sm:p-10">
                <div className="w-full max-w-xl rounded-xl border border-[#E7AD42]/45 bg-[var(--br-surface-alt)] p-6 space-y-4 shadow-exec">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E7AD42]/15 text-[#B87D14]">
                      <ShieldAlert className="h-5 w-5" />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h4 className="text-sm font-semibold text-[var(--br-text)]">
                        Embedded Preview Blocked by Destination Website
                      </h4>
                      <p className="text-xs font-mono text-[var(--br-accent)] break-all">
                        {validatedWebsiteUrl}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--br-text-secondary)] leading-relaxed">
                    {embedCheckResult?.reason ||
                      "This website restricts iframe embedding via HTTP security headers."}
                  </p>

                  {(embedCheckResult?.xFrameOptions || embedCheckResult?.frameAncestors) && (
                    <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface)] px-3.5 py-2.5 text-[11px] font-mono text-[var(--br-text-secondary)] space-y-1">
                      {embedCheckResult.xFrameOptions && (
                        <p>
                          <span className="text-[var(--br-muted)]">X-Frame-Options: </span>
                          <span className="text-[var(--br-text)]">
                            {embedCheckResult.xFrameOptions}
                          </span>
                        </p>
                      )}
                      {embedCheckResult.frameAncestors && (
                        <p>
                          <span className="text-[var(--br-muted)]">CSP frame-ancestors: </span>
                          <span className="text-[var(--br-text)]">
                            {embedCheckResult.frameAncestors}
                          </span>
                        </p>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-[var(--br-muted)] leading-relaxed">
                    BriefReady respects destination security policies and never bypasses{" "}
                    <span className="font-mono">X-Frame-Options</span> or{" "}
                    <span className="font-mono">Content-Security-Policy</span> headers, nor
                    displays unrelated placeholder content. Open the live website directly in a
                    new browser tab to review it.
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <Button asChild size="sm">
                      <a
                        href={validatedWebsiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open Website</span>
                      </a>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEmbedRetryCount((c) => c + 1)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Re-check Policy</span>
                    </Button>
                  </div>
                </div>
              </div>
            ) : embedCheckStatus === "unreachable" && !forceAttemptDirectEmbed ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center bg-[var(--br-surface)] p-6 sm:p-10">
                <div className="w-full max-w-xl rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-6 space-y-4 shadow-exec">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E7AD42]/15 text-[#B87D14]">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h4 className="text-sm font-semibold text-[var(--br-text)]">
                        Could Not Verify Website Embedding Compatibility
                      </h4>
                      <p className="text-xs font-mono text-[var(--br-accent)] break-all">
                        {validatedWebsiteUrl}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--br-text-secondary)] leading-relaxed">
                    {embedCheckResult?.reason ||
                      "The destination could not be reached during the server-side compatibility check."}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <Button asChild size="sm">
                      <a
                        href={validatedWebsiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open Website</span>
                      </a>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEmbedRetryCount((c) => c + 1)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retry Check</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setForceAttemptDirectEmbed(true)}
                    >
                      <span>Attempt Direct Iframe</span>
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              /* Real embedded iframe stage (scrollable container for honest scroll capture + pin alignment) */
              <div className="bg-white">
                <div
                  ref={websiteScrollContainerRef}
                  onScroll={handleWebsiteScroll}
                  className="relative h-[560px] w-full overflow-y-auto overflow-x-hidden bg-white"
                >
                  <div
                    ref={stageRef}
                    onPointerDown={overlayInteractive ? onStagePointerDown : undefined}
                    onPointerMove={overlayInteractive ? onStagePointerMove : undefined}
                    onPointerUp={overlayInteractive ? onStagePointerUp : undefined}
                    style={{ height: `${websiteCanvasHeight}px` }}
                    className={cn(
                      "relative w-full select-none",
                      stageClassName
                    )}
                  >
                    <iframe
                      key={`${media.id}:${validatedWebsiteUrl}`}
                      src={validatedWebsiteUrl}
                      title={`${media.title} — ${validatedWebsiteUrl}`}
                      scrolling="no"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                      referrerPolicy="no-referrer-when-downgrade"
                      onLoad={(e) => {
                        try {
                          const docHeight =
                            e.currentTarget.contentDocument?.documentElement
                              ?.scrollHeight;
                          if (docHeight && docHeight > 600) {
                            setWebsiteCanvasHeight(Math.min(5000, docHeight));
                          }
                        } catch {
                          // Cross-origin iframe; outer container scroll & Height selector keep pins aligned
                        }
                      }}
                      style={{ height: `${websiteCanvasHeight}px` }}
                      className={cn(
                        "block w-full border-0 bg-white",
                        overlayInteractive && "pointer-events-none"
                      )}
                    />

                    {/* Annotation pins / regions overlay — stays aligned over the website stage */}
                    <div
                      className={cn(
                        "absolute inset-0",
                        overlayInteractive ? "pointer-events-auto" : "pointer-events-none"
                      )}
                    >
                      {children}
                    </div>
                  </div>
                </div>

                {/* Honest embedding footer — never claims guaranteed render from iframe onLoad */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--br-border)] bg-[var(--br-surface)] px-3.5 py-2 text-[11px] text-[var(--br-text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 shrink-0 text-[#49A8CF]" />
                    <span>
                      {embedCheckStatus === "unknown"
                        ? embedCheckResult?.reason ||
                          "Embedding compatibility could not be verified beforehand. If the frame appears blank, open the website directly."
                        : "Showing live embedded destination. Cross-origin sites cannot be inspected by the browser — if a page appears blank or requires sign-in, open it directly."}
                    </span>
                  </span>
                  <a
                    href={validatedWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--br-accent)] hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>Open Website</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Image, PDF, and Video interactive annotation stage (scroll-safe & zoomable) */
        <div className="rounded-xl border border-[var(--br-border)] bg-[#0F172A] p-0 shadow-exec overflow-hidden">
          <div className="max-h-[680px] w-full overflow-auto">
            <div
              ref={stageRef}
              onPointerDown={overlayInteractive ? onStagePointerDown : undefined}
              onPointerMove={overlayInteractive ? onStagePointerMove : undefined}
              onPointerUp={overlayInteractive ? onStagePointerUp : undefined}
              style={
                !hasNativeVideo && zoomPercent !== 100
                  ? { width: `${zoomPercent}%`, minWidth: "100%" }
                  : undefined
              }
              className={cn("relative w-full select-none", stageClassName)}
            >
              {/* PDF renderer */}
              {isPdf ? (
                hasUploadedPdf && media.mediaUrl ? (
                  <PdfCanvasRenderer
                    pdfUrl={media.mediaUrl}
                    title={media.title}
                    activePage={clampedPage}
                    zoomPercent={zoomPercent}
                    onPageCountDetected={setDetectedPdfPages}
                    overlayInteractive={overlayInteractive}
                  />
              ) : currentPdfPage ? (
                <div className="bg-[#F8FAFC] text-[#0F172A] p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded bg-[#3478C8]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#265B9B]">
                        <FileText className="h-3 w-3" />
                        <span>
                          PDF Specification · Page {currentPdfPage.pageNumber} / {totalPages}
                        </span>
                      </span>
                      <h4 className="mt-2 text-base sm:text-lg font-bold text-slate-900">
                        {currentPdfPage.title}
                      </h4>
                      <p className="text-xs text-slate-500">{currentPdfPage.subtitle}</p>
                    </div>
                    <span className="rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-mono text-slate-600">
                      {media.version}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-[#1E293B]">
                    <img
                      src={currentPdfPage.imageUrl || media.imageUrl}
                      alt={`${media.title} — Page ${currentPdfPage.pageNumber}`}
                      draggable={false}
                      className="block w-full h-auto"
                    />
                  </div>

                  {currentPdfPage.sections && currentPdfPage.sections.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {currentPdfPage.sections.map((section) => (
                        <div
                          key={section.heading}
                          className="rounded-lg border border-slate-200 bg-white p-3.5"
                        >
                          <p className="text-xs font-semibold text-slate-900">
                            {section.heading}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {section.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <img
                  src={media.imageUrl}
                  alt={media.title}
                  draggable={false}
                  className="block w-full h-auto"
                />
              )
            ) : isVideo ? (
              /* Video renderer (native HTML5 <video> or interactive multi-chapter demo player) */
              hasNativeVideo ? (
                <video
                  ref={videoRef}
                  src={media.mediaUrl}
                  onLoadedMetadata={(e) => {
                    const el = e.currentTarget;
                    if (Number.isFinite(el.duration) && el.duration > 0) {
                      setNativeDurationSec(el.duration);
                    }
                    el.defaultPlaybackRate = playbackRateRef.current;
                    el.playbackRate = playbackRateRef.current;
                  }}
                  onCanPlay={(e) => {
                    const el = e.currentTarget;
                    if (Math.abs(el.playbackRate - playbackRateRef.current) > 0.001) {
                      el.defaultPlaybackRate = playbackRateRef.current;
                      el.playbackRate = playbackRateRef.current;
                    }
                  }}
                  onTimeUpdate={(e) => {
                    const floored = Math.floor(e.currentTarget.currentTime);
                    lastReportedVideoTimeRef.current = floored;
                    onTimeChange(floored);
                  }}
                  onPlay={(e) => {
                    const el = e.currentTarget;
                    if (Math.abs(el.playbackRate - playbackRateRef.current) > 0.001) {
                      el.defaultPlaybackRate = playbackRateRef.current;
                      el.playbackRate = playbackRateRef.current;
                    }
                    setIsPlaying(true);
                  }}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  onRateChange={(e) => {
                    const el = e.currentTarget;
                    if (typeof document !== "undefined" && document.fullscreenElement === el) {
                      const matched = VIDEO_PLAYBACK_SPEEDS.find(
                        (speed) => Math.abs(el.playbackRate - speed) < 0.01
                      );
                      if (matched && matched !== playbackRateRef.current) {
                        playbackRateRef.current = matched;
                        setPlaybackRate(matched);
                      }
                    }
                  }}
                  className="block w-full max-h-[540px] bg-black"
                  playsInline
                />
              ) : (
                <div className="relative bg-[#0F172A]">
                  <img
                    src={activeChapter?.imageUrl || media.imageUrl}
                    alt={activeChapter?.label || media.title}
                    draggable={false}
                    className="block w-full h-auto opacity-95"
                  />
                  <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs tabular-nums">
                      <Film className="h-3 w-3 text-[#49A8CF]" />
                      <span>
                        {formatTimestamp(currentTimeSec)} / {formatTimestamp(durationSec)}
                      </span>
                    </span>
                    {activeChapter && (
                      <span className="rounded-md bg-black/65 px-2.5 py-1 text-[11px] text-slate-100 backdrop-blur-xs">
                        {activeChapter.label}
                      </span>
                    )}
                  </div>
                  {activeChapter?.caption && (
                    <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg bg-black/70 px-3 py-1.5 text-xs text-slate-100 backdrop-blur-xs">
                      {activeChapter.caption}
                    </div>
                  )}
                </div>
              )
            ) : (
              /* Standard image / screenshot renderer */
              <img
                src={media.imageUrl}
                alt={media.title}
                draggable={false}
                className="block w-full h-auto"
              />
            )}

            {/* Annotation pins / regions overlay */}
            <div
              className={cn(
                "absolute inset-0",
                overlayInteractive ? "pointer-events-auto" : "pointer-events-none"
              )}
            >
              {children}
            </div>
          </div>
          </div>
        </div>
      )}

      {/* Video transport & chapter scrubber */}
      {isVideo && (
        <div className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] p-3.5 space-y-3 shadow-exec">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={togglePlay}
              className="h-8 w-8 p-0 shrink-0"
              aria-label={isPlaying ? "Pause video walkthrough" : "Play video walkthrough"}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </Button>

            <div className="relative flex-1">
              <input
                type="range"
                min={0}
                max={durationSec}
                value={Math.min(currentTimeSec, durationSec)}
                onChange={(e) => {
                  seekVideoTo(Number(e.target.value));
                }}
                aria-label="Video timestamp scrubber"
                className="w-full accent-[#3478C8] cursor-pointer"
              />
              {videoAnnotationTimes.length > 0 && (
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-medium text-[var(--br-muted)]">
                    Annotation timestamps:
                  </span>
                  {videoAnnotationTimes.map((marker) => (
                    <button
                      key={marker.id}
                      type="button"
                      onClick={() => {
                        seekVideoTo(marker.timestampSec);
                      }}
                      className={cn(
                        "rounded border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums transition-colors",
                        Math.abs(currentTimeSec - marker.timestampSec) <= 2
                          ? "border-[#3478C8] bg-[#3478C8]/15 text-[#3478C8]"
                          : "border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text-secondary)] hover:border-[#3478C8]/50"
                      )}
                    >
                      #{marker.indexNumber} @ {formatTimestamp(marker.timestampSec)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="shrink-0 text-xs font-mono text-[var(--br-text-secondary)] tabular-nums">
              {formatTimestamp(currentTimeSec)} / {formatTimestamp(durationSec)}
            </span>

            {hasNativeVideo && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleRequestFullscreen}
                className="h-8 w-8 p-0 shrink-0"
                aria-label="Toggle video fullscreen"
                title="Fullscreen"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          {/* Playback speed controls (0.5x – 2x) wired directly to HTMLVideoElement.playbackRate */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--br-border)]">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Video playback speed">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--br-muted)] mr-1">
                <Gauge className="h-3.5 w-3.5" />
                <span>Speed</span>
              </span>
              {VIDEO_PLAYBACK_SPEEDS.map((speed) => {
                const isSelected = playbackRate === speed;
                return (
                  <button
                    key={speed}
                    type="button"
                    aria-pressed={isSelected}
                    data-playback-speed={speed}
                    onClick={() => handlePlaybackRateChange(speed)}
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors",
                      isSelected
                        ? "border-[var(--br-accent)] bg-[var(--br-accent-soft)] text-[var(--br-accent)]"
                        : "border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text-secondary)] hover:text-[var(--br-text)] hover:border-[var(--br-accent)]/50"
                    )}
                  >
                    {speed}x
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-mono text-[var(--br-muted)] tabular-nums">
              Rate: {playbackRate}x
            </span>
          </div>

          {chapters.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--br-border)]">
              {chapters.map((chapter) => {
                const isActive = activeChapter?.timestampSec === chapter.timestampSec;
                return (
                  <button
                    key={chapter.timestampSec}
                    type="button"
                    onClick={() => {
                      seekVideoTo(chapter.timestampSec);
                    }}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      isActive
                        ? "border-[var(--br-accent)] bg-[var(--br-accent-soft)] text-[var(--br-accent)]"
                        : "border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text-secondary)] hover:text-[var(--br-text)]"
                    )}
                  >
                    {chapter.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Subtle media kind caption for standard images */}
      {!isPdf && !isVideo && !isWebsite && (
        <div className="flex items-center justify-between px-1 text-[11px] text-[var(--br-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <ImageIcon className="h-3 w-3" />
            <span>
              {getMediaKindLabel(media.kind)} · {media.viewport}
            </span>
          </span>
          <span>Version {media.version}</span>
        </div>
      )}
    </div>
  );
}
