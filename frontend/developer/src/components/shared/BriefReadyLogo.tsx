/* eslint-disable @next/next/no-img-element */
import React from "react";
import { cn } from "@/lib/utils";

interface BriefReadyLogoProps {
  className?: string;
  alt?: string;
  priority?: boolean;
  tone?: "light" | "dark";
}

/**
 * Original BriefReady landing page wordmark graphic.
 * Defaults to "light" for dark/slate surfaces (#080D1A, #3E4A5B),
 * and adapts via contrast filter when "dark" is specified for light surfaces.
 */
export function BriefReadyLogo({
  className,
  alt = "BriefReady",
  priority = false,
  tone = "light",
}: BriefReadyLogoProps) {
  return (
    <img
      src="/images/briefready-logo.png"
      alt={alt}
      width={1848}
      height={464}
      decoding={priority ? "sync" : "async"}
      className={cn(
        "h-7 w-auto object-contain select-none shrink-0",
        tone === "dark" && "brightness-[0.52] saturate-[1.15] contrast-125",
        className
      )}
    />
  );
}
