import React from "react";
import { Info } from "lucide-react";

interface PrototypeNoticeBannerProps {
  title?: string;
  message: string;
}

export function PrototypeNoticeBanner({
  title = "Workspace Note",
  message,
}: PrototypeNoticeBannerProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#49A8CF]/30 bg-[#49A8CF]/10 px-4 py-3 text-xs text-[var(--br-text)]">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#49A8CF]" strokeWidth={1.8} />
      <div className="leading-relaxed">
        <span className="font-semibold text-[var(--br-text)]">{title}: </span>
        <span className="text-[var(--br-text-secondary)]">{message}</span>
      </div>
    </div>
  );
}
