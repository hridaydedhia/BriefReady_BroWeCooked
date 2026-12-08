"use client";

import React from "react";
import { VisualAnnotation } from "@/types";
import { cn } from "@/lib/utils";

interface AnnotationPinProps {
  annotation: VisualAnnotation;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function AnnotationPin({
  annotation,
  selected,
  onSelect,
}: AnnotationPinProps) {
  const colorRing =
    annotation.status === "Resolved"
      ? "border-[#5DAA79] bg-[#5DAA79] text-white"
      : annotation.status === "Accepted"
        ? "border-[#3478C8] bg-[#3478C8] text-white"
        : annotation.status === "Interpreted"
          ? "border-[#49A8CF] bg-[#49A8CF] text-white"
          : "border-[#E7AD42] bg-[#E7AD42] text-[#202B3C]";

  const regionRing =
    annotation.status === "Resolved"
      ? "border-[#5DAA79] bg-[#5DAA79]/18 text-[#3A7D53]"
      : annotation.status === "Accepted"
        ? "border-[#3478C8] bg-[#3478C8]/18 text-[#3478C8]"
        : annotation.status === "Interpreted"
          ? "border-[#49A8CF] bg-[#49A8CF]/18 text-[#267B9E]"
          : "border-[#E7AD42] bg-[#E7AD42]/20 text-[#A47218]";

  if (annotation.shape === "region") {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(annotation.id);
        }}
        aria-label={`Select region annotation #${annotation.indexNumber}`}
        style={{
          left: `${annotation.x}%`,
          top: `${annotation.y}%`,
          width: `${annotation.width || 16}%`,
          height: `${annotation.height || 14}%`,
        }}
        className={cn(
          "absolute rounded-full border-2 transition-all focus:outline-none",
          regionRing,
          selected
            ? "ring-4 ring-[#3478C8]/35 scale-[1.01] z-20"
            : "hover:ring-2 hover:ring-[#3478C8]/25 z-10"
        )}
      >
        <span
          className={cn(
            "absolute -left-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-bold shadow-md tabular-nums",
            colorRing
          )}
        >
          {annotation.indexNumber}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(annotation.id);
      }}
      aria-label={`Select pin annotation #${annotation.indexNumber}`}
      style={{
        left: `${annotation.x}%`,
        top: `${annotation.y}%`,
      }}
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md transition-transform focus:outline-none tabular-nums",
        colorRing,
        selected ? "scale-125 ring-4 ring-[#3478C8]/35 z-20" : "hover:scale-110 z-10"
      )}
    >
      {annotation.indexNumber}
    </button>
  );
}
