"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Bell,
  CheckCircle2,
  Menu,
  Settings,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeSelector } from "@/components/theme/ThemeSelector";
import { useDeveloperStore } from "@/hooks/useDeveloperStore";
import { formatRelativeDate, getGreeting, getInitials } from "@/lib/utils";
import { useMidnightToast } from "@/components/ui/toast";

export function computeProfileCompletion(
  profile: ReturnType<typeof useDeveloperStore>["profile"]
): number {
  const checks = [
    Boolean(profile.fullName.trim()),
    Boolean(profile.title.trim()),
    Boolean(profile.bio.trim()),
    profile.skills.length >= 3,
    profile.specializations.length >= 1,
    profile.portfolioLinks.length >= 1,
    Boolean(profile.contactEmail.trim()),
    profile.preferredCategories.length >= 1,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function DeveloperTopbar({
  onOpenMobileMenu,
  title,
  subtitle,
}: {
  onOpenMobileMenu: () => void;
  title?: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const {
    profile,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    switchRoleMode,
    logoutFreelancer,
  } = useDeveloperStore();
  const { notify } = useMidnightToast();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const completionPct = computeProfileCompletion(profile);
  const displayName =
    profile.fullName?.trim() ||
    profile.contactEmail?.split("@")[0] ||
    "Specialist";

  return (
    <header
      style={{
        borderColor: "var(--br-border)",
        backgroundColor: "var(--br-surface)",
      }}
      className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b px-4 sm:px-6 lg:px-8 transition-colors"
    >
      <div className="flex items-center gap-3 min-w-0">
        <Button
          variant="outline"
          size="icon"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden shrink-0 h-8 w-8"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-[var(--br-text)]">
            {title || `${getGreeting()}, ${displayName}`}
          </h1>
          <p className="hidden sm:block truncate text-xs text-[var(--br-text-secondary)]">
            {subtitle || (profile.title ? `${profile.title} · Specialist Workspace` : "Specialist Workspace")}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="success" className="hidden xl:inline-flex tabular-nums">
          <CheckCircle2 className="h-3 w-3" />
          <span>Profile {completionPct}%</span>
        </Badge>

        <ThemeSelector />

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Notifications" className="relative h-8 w-8">
              <Bell className="h-4 w-4 text-[var(--br-text-secondary)]" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--br-accent)] px-1 text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 sm:w-96 p-0 overflow-hidden">
            <div
              style={{ borderColor: "var(--br-border)" }}
              className="flex items-center justify-between border-b px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--br-text)]">Notifications</p>
                <p className="text-xs text-[var(--br-text-secondary)] tabular-nums">{unreadCount} unread</p>
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs font-medium text-[var(--br-accent)] hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-72 divide-y divide-[var(--br-border)] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[var(--br-text-secondary)]">
                  No notifications yet.
                </div>
              ) : (
                notifications.slice(0, 5).map((n) => (
                  <Link
                    key={n.id}
                    href={n.href}
                    onClick={() => markNotificationRead(n.id)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-[var(--br-surface-alt)]"
                  >
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: n.read ? "var(--br-muted)" : "var(--br-accent)" }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--br-text)]">{n.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[var(--br-text-secondary)]">
                        {n.description}
                      </p>
                      <p className="mt-1 text-[10px] text-[var(--br-muted)] tabular-nums">
                        {formatRelativeDate(n.timestamp)}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
            <div style={{ borderColor: "var(--br-border)" }} className="border-t p-2.5 text-center">
              <Link href="/notifications" className="text-xs font-medium text-[var(--br-accent)] hover:underline">
                View all notifications
              </Link>
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 pl-1.5 pr-2.5 h-8">
              <span className="flex h-5.5 w-5.5 items-center justify-center rounded bg-[var(--br-accent)] text-[10px] font-semibold text-white">
                {getInitials(displayName)}
              </span>
              <span className="hidden md:inline max-w-[130px] truncate text-xs font-medium">
                {displayName}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel>
              <p className="text-xs font-semibold text-[var(--br-text)]">{displayName}</p>
              <p className="text-[11px] font-normal text-[var(--br-text-secondary)]">
                Mode: {profile.activeRole === "freelancer" ? "Freelancer" : "Client"}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <UserRound className="h-4 w-4 text-[var(--br-accent)]" />
              <span>Public Profile &amp; Reputation</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="h-4 w-4 text-[var(--br-text-secondary)]" />
              <span>Appearance &amp; Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                const next = profile.activeRole === "freelancer" ? "client" : "freelancer";
                switchRoleMode(next);
                notify({
                  title: `Switched role mode to ${next === "freelancer" ? "Freelancer" : "Client"}`,
                  variant: next === "client" ? "warning" : "success",
                });
              }}
            >
              <ArrowLeftRight className="h-4 w-4 text-[var(--br-accent)]" />
              <span>
                Switch to {profile.activeRole === "freelancer" ? "Client" : "Freelancer"} Mode
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                logoutFreelancer();
                router.push("/login");
              }}
              className="text-[#D85C57] focus:text-[#D85C57]"
            >
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
