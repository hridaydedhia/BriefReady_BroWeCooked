"use client";

import React from "react";
import { VisualAnnotation } from "@/types";
import { cn } from "@/lib/utils";

interface AnnotationPinProps {
  annotation: VisualAnnotation;
  selected: boolean;
  onSelect: (id: string) => void;
}

function getDefaultStatusHex(status: VisualAnnotation["status"]): string {
  switch (status) {
    case "Resolved":
      return "#34D399";
    case "Accepted":
      return "#8B9CFF";
    case "Interpreted":
      return "#A78BFA";
    default:
      return "#FBBF24";
  }
}

export function AnnotationPin({
  annotation,
  selected,
  onSelect,
}: AnnotationPinProps) {
  const accentHex = annotation.pinColor || getDefaultStatusHex(annotation.status);
  const isBoxRegion =
    annotation.shape === "region" && annotation.regionStyle === "box";
  const showTooltipBelow = annotation.y < 24;

  const hoverTooltip = (
    <div
      className={cn(
        "pointer-events-none absolute left-1/2 z-40 w-56 -translate-x-1/2 rounded-xl border border-white/[0.14] bg-[#0B1222]/95 p-2.5 text-left opacity-0 shadow-2xl backdrop-blur-xl transition-all duration-150 group-hover:opacity-100",
        showTooltipBelow ? "top-full mt-2" : "bottom-full mb-2"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
        <span className="font-bold text-[#F4F6FC]">
          #{annotation.indexNumber} · {annotation.status}
        </span>
        <div className="flex items-center gap-1">
          {annotation.priority && (
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[9px] font-bold uppercase",
                annotation.priority === "high"
                  ? "bg-[#FB7185]/20 text-[#FDA4AF]"
                  : annotation.priority === "medium"
                    ? "bg-[#FBBF24]/20 text-[#FDE68A]"
                    : "bg-[#34D399]/20 text-[#A7F3D0]"
              )}
            >
              {annotation.priority}
            </span>
          )}
          {annotation.categoryTag && (
            <span className="rounded bg-white/[0.08] px-1.5 py-0.5 text-[9px] text-[#C7D2FE]">
              {annotation.categoryTag}
            </span>
          )}
        </div>
      </div>
      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#CBD5E1]">
        {annotation.comment}
      </p>
    </div>
  );

  if (annotation.shape === "region") {
    return (
      <button
        type="button"
        data-annotation-id={annotation.id}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(annotation.id);
        }}
        aria-label={`Select ${isBoxRegion ? "box" : "circle"} annotation #${annotation.indexNumber}`}
        style={{
          left: `${annotation.x}%`,
          top: `${annotation.y}%`,
          width: `${annotation.width || 16}%`,
          height: `${annotation.height || 14}%`,
          borderColor: accentHex,
          backgroundColor: `${accentHex}24`,
          color: accentHex,
          boxShadow: selected
            ? `0 0 0 3px ${accentHex}55, 0 8px 24px rgba(2,6,23,0.45)`
            : undefined,
        }}
        className={cn(
          "group pointer-events-auto absolute border-2 transition-all focus:outline-none",
          isBoxRegion ? "rounded-xl" : "rounded-full",
          selected
            ? "scale-[1.01] z-20"
            : "hover:brightness-110 z-10"
        )}
      >
        <span
          style={{ borderColor: accentHex, color: "#F4F6FC" }}
          className="absolute -left-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full border bg-[#080D1A] text-[11px] font-bold shadow-lg tabular-nums"
        >
          {annotation.indexNumber}
        </span>
        {hoverTooltip}
      </button>
    );
  }

  return (
    <button
      type="button"
      data-annotation-id={annotation.id}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(annotation.id);
      }}
      aria-label={`Select pin annotation #${annotation.indexNumber}`}
      style={{
        left: `${annotation.x}%`,
        top: `${annotation.y}%`,
        borderColor: accentHex,
        backgroundColor: `${accentHex}38`,
        color: "#F4F6FC",
        boxShadow: selected
          ? `0 0 0 4px ${accentHex}55, 0 8px 22px rgba(2,6,23,0.75)`
          : "0 6px 18px rgba(2,6,23,0.7)",
      }}
      className={cn(
        "group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold backdrop-blur-md transition-transform focus:outline-none tabular-nums",
        selected ? "scale-125 z-20" : "hover:scale-110 z-10"
      )}
    >
      {annotation.indexNumber}
      {hoverTooltip}
    </button>
  );
}
