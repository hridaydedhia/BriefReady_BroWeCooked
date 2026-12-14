"use client";

import React, { useState } from "react";
import { AlertTriangle, ExternalLink, Globe, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ClientAnnotation, ReviewPreviewAsset } from "@/types";
import { cn, validateLivePreviewUrl } from "@/lib/utils";

export function AnnotationViewerCanvas({
  preview,
  annotations,
  selectedId,
  onSelectAnnotation,
}: {
  preview: ReviewPreviewAsset;
  annotations: ClientAnnotation[];
  selectedId: string | null;
  onSelectAnnotation: (id: string) => void;
}) {
  const [viewMode, setViewMode] = useState<"screenshot" | "live">("screenshot");
  const [iframeFailed, setIframeFailed] = useState(false);

  const liveUrlCheck = preview.livePreviewUrl
    ? validateLivePreviewUrl(preview.livePreviewUrl)
    : { valid: false };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] px-4 py-2.5 shadow-exec">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={viewMode === "screenshot" ? "default" : "outline"}
            onClick={() => setViewMode("screenshot")}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Screenshot &amp; Pins (Primary)</span>
          </Button>
          {preview.livePreviewUrl && (
            <Button
              type="button"
              size="sm"
              variant={viewMode === "live" ? "default" : "outline"}
              onClick={() => {
                setIframeFailed(false);
                setViewMode("live");
              }}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Live Preview URL</span>
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--br-text-secondary)] tabular-nums">
          <Badge variant="secondary">{preview.version}</Badge>
          <span>{annotations.length} client annotation(s)</span>
        </div>
      </div>

      {viewMode === "screenshot" ? (
        <div className="relative w-full overflow-hidden rounded-xl border border-[var(--br-border)] bg-[#F8FAFC] shadow-exec-md">
          <img
            src={preview.imageUrl}
            alt={preview.title}
            className="block w-full h-auto"
          />
          {annotations.map((ann) => {
            const isSelected = selectedId === ann.id;
            const ringStyle =
              ann.status === "Resolved"
                ? "border-[#5DAA79] bg-[#5DAA79]/20 text-[#3A7D53]"
                : ann.status === "Accepted"
                  ? "border-[#3478C8] bg-[#3478C8]/20 text-[#255FA6]"
                  : ann.status === "Interpreted"
                    ? "border-[#49A8CF] bg-[#49A8CF]/20 text-[#267B9E]"
                    : "border-[#E7AD42] bg-[#E7AD42]/25 text-[#A47218]";

            if (ann.shape === "region") {
              return (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => onSelectAnnotation(ann.id)}
                  style={{
                    left: `${ann.x}%`,
                    top: `${ann.y}%`,
                    width: `${ann.width || 16}%`,
                    height: `${ann.height || 14}%`,
                  }}
                  className={cn(
                    "absolute rounded-full border-2 transition-all focus:outline-none",
                    ringStyle,
                    isSelected ? "ring-4 ring-[#3478C8]/40 z-20" : "z-10 hover:ring-2 hover:ring-[#3478C8]/30"
                  )}
                >
                  <span className="absolute -left-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white border border-current text-[11px] font-bold shadow-sm tabular-nums">
                    {ann.indexNumber}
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
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-white/95 text-xs font-bold shadow-md transition-transform focus:outline-none tabular-nums",
                  ringStyle,
                  isSelected ? "scale-125 ring-4 ring-[#3478C8]/40 z-20" : "z-10 hover:scale-110"
                )}
              >
                {ann.indexNumber}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] overflow-hidden shadow-exec">
          {!liveUrlCheck.valid || iframeFailed ? (
            <div className="p-8 text-center space-y-3">
              <AlertTriangle className="mx-auto h-8 w-8 text-[#E7AD42]" />
              <h4 className="text-sm font-semibold text-[var(--br-text)]">
                Live Tunnelled Preview Unavailable or Blocked by Frame Policy
              </h4>
              <p className="mx-auto max-w-md text-xs text-[var(--br-text-secondary)] leading-relaxed">
                {liveUrlCheck.reason ||
                  "The external preview tunnel is offline or disallows iframe embedding. Switch back to the Screenshot & Pins tab—uploaded image review is the primary workflow."}
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <Button size="sm" variant="outline" onClick={() => setViewMode("screenshot")}>
                  Switch to Screenshot Viewer
                </Button>
                {liveUrlCheck.valid && preview.livePreviewUrl && (
                  <Button asChild size="sm" variant="secondary">
                    <a href={preview.livePreviewUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open URL Externally</span>
                    </a>
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2 p-3">
              <div className="flex items-center justify-between text-xs text-[var(--br-text-secondary)] px-1">
                <span className="truncate">Sandboxed Frame: {preview.livePreviewUrl}</span>
                <button
                  type="button"
                  onClick={() => setIframeFailed(true)}
                  className="text-[#C48A22] hover:underline"
                >
                  Tunnel offline? Show fallback
                </button>
              </div>
              <iframe
                src={preview.livePreviewUrl}
                title={preview.title}
                sandbox="allow-scripts allow-same-origin"
                onError={() => setIframeFailed(true)}
                className="h-[480px] w-full rounded-lg border border-[var(--br-border)] bg-white"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
