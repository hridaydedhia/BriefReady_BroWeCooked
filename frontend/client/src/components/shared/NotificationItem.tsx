"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  CheckCircle2,
  CircleHelp,
  Eye,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { AppNotification, NotificationType } from "@/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const ICON_MAP: Record<NotificationType, React.ElementType> = {
  freelancer_shortlisted: Users,
  proposal_received: Sparkles,
  freelancer_response: Users,
  clarification_answered: CircleHelp,
  milestone_ready: Eye,
  annotation_interpreted: Sparkles,
  change_requested: MessageSquare,
  milestone_approved: CheckCircle2,
  scope_change_requested: ShieldAlert,
  project_appointed: UserCheck,
  appointment_approved: CheckCircle2,
  appointment_declined: XCircle,
  progress_logged: TrendingUp,
};

interface NotificationItemProps {
  notification: AppNotification;
  onMarkRead: (id: string) => void;
}

export function NotificationItem({
  notification,
  onMarkRead,
}: NotificationItemProps) {
  const Icon = ICON_MAP[notification.type] || Bell;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border p-4 transition-colors",
        notification.read
          ? "border-[var(--br-border)] bg-[var(--br-surface)]"
          : "border-[var(--br-accent)]/35 bg-[var(--br-surface)] shadow-exec"
      )}
    >
      <div className="flex items-start gap-3.5">
        <div
          className={cn(
            "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
            notification.type === "scope_change_requested"
              ? "border-[#E7AD42]/35 bg-[#E7AD42]/12 text-[#B8821B]"
              : notification.type === "milestone_approved"
                ? "border-[#5DAA79]/35 bg-[#5DAA79]/12 text-[#3D8256]"
                : "border-[#3478C8]/25 bg-[#3478C8]/10 text-[#3478C8]"
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-[var(--br-text)]">
              {notification.title}
            </h4>
            {!notification.read && (
              <span className="rounded bg-[var(--br-accent)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                New
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[var(--br-text-secondary)] leading-relaxed">
            {notification.description}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--br-muted)] tabular-nums">
            {notification.projectTitle && <span>{notification.projectTitle}</span>}
            {notification.projectTitle && <span>·</span>}
            <span>{formatRelativeDate(notification.timestamp)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
        {!notification.read && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onMarkRead(notification.id)}
          >
            Mark read
          </Button>
        )}
        <Button asChild variant="glass" size="sm">
          <Link
            href={notification.actionHref}
            onClick={() => onMarkRead(notification.id)}
          >
            <span>Open</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
