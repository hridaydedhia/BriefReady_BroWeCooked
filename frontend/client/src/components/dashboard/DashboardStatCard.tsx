"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface DashboardStatCardProps {
  label: string;
  value: number | string;
  helper: string;
  icon: LucideIcon;
  tone?: "primary" | "info" | "warning" | "success" | "violet";
}

const TONE_CLASSES: Record<NonNullable<DashboardStatCardProps["tone"]>, string> = {
  primary: "bg-[#3478C8]/10 text-[#3478C8] border-[#3478C8]/20",
  info: "bg-[#49A8CF]/10 text-[#49A8CF] border-[#49A8CF]/20",
  violet: "bg-[#49A8CF]/10 text-[#49A8CF] border-[#49A8CF]/20",
  warning: "bg-[#E7AD42]/12 text-[#A47218] border-[#E7AD42]/25",
  success: "bg-[#5DAA79]/12 text-[#3A7D53] border-[#5DAA79]/25",
};

export function DashboardStatCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = "primary",
}: DashboardStatCardProps) {
  return (
    <Card interactive className="overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--br-muted)]">
              {label}
            </p>
            <p className="text-2xl font-semibold tracking-tight text-[var(--br-text)] tabular-nums">
              {value}
            </p>
          </div>
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
              TONE_CLASSES[tone]
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.85} />
          </div>
        </div>
        <p className="mt-2.5 text-xs text-[var(--br-text-secondary)]">{helper}</p>
      </CardContent>
    </Card>
  );
}
