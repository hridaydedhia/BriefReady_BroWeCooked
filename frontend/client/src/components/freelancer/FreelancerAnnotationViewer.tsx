"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReviewScreenshot, VisualAnnotation } from "@/types";
import { cn, validateLivePreviewUrl } from "@/lib/utils";

interface FreelancerAnnotationViewerProps {
  preview: ReviewScreenshot;
  annotations: VisualAnnotation[];
  selectedAnnotationId: string | null;
  onSelectAnnotation: (id: string) => void;
}

export function FreelancerAnnotationViewer({
  preview,
  annotations,
  selectedAnnotationId,
  onSelectAnnotation,
}: FreelancerAnnotationViewerProps) {
  const [viewMode, setViewMode] = useState<"screenshot" | "live">("screenshot");

  const urlCheck = preview.livePreviewUrl
    ? validateLivePreviewUrl(preview.livePreviewUrl)
    : { valid: false, reason: "No live preview URL attached." };

  const hasValidLiveUrl = Boolean(preview.livePreviewUrl && urlCheck.valid);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] px-4 py-2.5 shadow-exec">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={viewMode === "screenshot" ? "default" : "outline"}
            onClick={() => setViewMode("screenshot")}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Annotated Screenshot ({preview.version})</span>
          </Button>
          {preview.livePreviewUrl && (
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
          <Badge variant="secondary">{preview.viewport}</Badge>
          <span>Click any numbered pin to inspect client feedback</span>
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
                  onClick={() => setViewMode("screenshot")}
                  className="font-semibold text-[var(--br-accent)] hover:underline"
                >
                  Annotated Screenshot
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
        <div className="relative w-full overflow-hidden rounded-xl border border-[var(--br-border)] bg-[#1E293B] select-none shadow-exec">
          <img
            src={preview.imageUrl}
            alt={preview.title}
            draggable={false}
            className="block w-full h-auto"
          />

          {annotations.map((ann) => {
            const isSelected = selectedAnnotationId === ann.id;
            const isResolved = ann.status === "Resolved";

            if (ann.shape === "region" && ann.width && ann.height) {
              return (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => onSelectAnnotation(ann.id)}
                  style={{
                    left: `${ann.x}%`,
                    top: `${ann.y}%`,
                    width: `${ann.width}%`,
                    height: `${ann.height}%`,
                  }}
                  aria-label={`Inspect client annotation #${ann.indexNumber}`}
                  className={cn(
                    "absolute rounded-full border-2 transition-all cursor-pointer",
                    isResolved
                      ? "border-[#5DAA79] bg-[#5DAA79]/18"
                      : isSelected
                        ? "border-[#49A8CF] bg-[#49A8CF]/22 ring-4 ring-[#49A8CF]/30"
                        : "border-[#3478C8] bg-[#3478C8]/18 hover:bg-[#3478C8]/28"
                  )}
                >
                  <span
                    className={cn(
                      "absolute -top-3 -left-3 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-md tabular-nums",
                      isResolved
                        ? "bg-[#5DAA79]"
                        : isSelected
                          ? "bg-[#49A8CF]"
                          : "bg-[#3478C8]"
                    )}
                  >
                    {isResolved ? <CheckCircle2 className="h-3.5 w-3.5" /> : ann.indexNumber}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={ann.id}
                type="button"
                onClick={() => onSelectAnnotation(ann.id)}
                style={{ left: `${ann.x}%`, top: `${ann.y}%` }}
                aria-label={`Inspect client annotation #${ann.indexNumber}`}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow-md transition-transform cursor-pointer tabular-nums",
                  isResolved
                    ? "bg-[#5DAA79] ring-2 ring-[#5DAA79]/40"
                    : isSelected
                      ? "scale-115 bg-[#49A8CF] ring-4 ring-[#49A8CF]/35"
                      : "bg-[#3478C8] ring-2 ring-[#3478C8]/40 hover:scale-110"
                )}
              >
                {isResolved ? <CheckCircle2 className="h-3.5 w-3.5" /> : ann.indexNumber}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
