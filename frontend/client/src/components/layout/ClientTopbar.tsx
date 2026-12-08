"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Menu, Plus, Search, Settings, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { DemoPersonaSwitcher } from "@/components/shared/DemoPersonaBar";
import { useClientStore } from "@/hooks/useClientStore";
import { formatRelativeDate, getInitials } from "@/lib/utils";

export function ClientTopbar({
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
    authSession,
    profile,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    signOutSession,
  } = useClientStore();
  const [searchQuery, setSearchQuery] = useState("");

  const displayName =
    profile.name?.trim() ||
    authSession?.displayName?.trim() ||
    authSession?.email?.split("@")[0] ||
    "User";
  const displayEmail = profile.email?.trim() || authSession?.email || "";

  const unreadCount = notifications.filter((n) => !n.read).length;
  const recentNotifications = notifications.slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/client/projects?q=${encodeURIComponent(searchQuery.trim())}`);
  };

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
          variant="glass"
          size="icon"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden shrink-0 h-8 w-8"
        >
          <Menu className="h-4 w-4" />
        </Button>

        {title ? (
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-[var(--br-text)]">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden sm:block truncate text-xs text-[var(--br-text-secondary)]">
                {subtitle}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSearchSubmit} className="relative hidden md:block w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--br-muted)]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, briefs..."
              className="h-8.5 pl-8.5 text-xs bg-[var(--br-surface-alt)]"
            />
          </form>
        )}
      </div>

      <div className="flex items-center gap-2">
        <DemoPersonaSwitcher />
        <ThemeSelector />

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="glass" size="icon" aria-label="Open notifications" className="relative h-8 w-8">
              <Bell className="h-4 w-4 text-[var(--br-text-secondary)]" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--br-accent)] px-1 text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 sm:w-96 p-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--br-border)] px-4 py-3">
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
            <div className="max-h-80 divide-y divide-[var(--br-border)] overflow-y-auto">
              {recentNotifications.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[var(--br-text-secondary)]">
                  No notifications yet.
                </div>
              ) : (
                recentNotifications.map((notif) => (
                  <Link
                    key={notif.id}
                    href={notif.actionHref}
                    onClick={() => markNotificationRead(notif.id)}
                    className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-[var(--br-surface-alt)]"
                  >
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: notif.read ? "var(--br-muted)" : "var(--br-accent)",
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--br-text)]">{notif.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[var(--br-text-secondary)]">
                        {notif.description}
                      </p>
                      <p className="mt-1 text-[10px] text-[var(--br-muted)] tabular-nums">
                        {formatRelativeDate(notif.timestamp)}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
            <div className="border-t border-[var(--br-border)] p-2.5 text-center bg-[var(--br-surface-alt)]">
              <Link href="/notifications" className="text-xs font-medium text-[var(--br-accent)] hover:underline">
                View Notification Centre
              </Link>
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="glass" size="sm" className="gap-2 pl-1.5 pr-2.5 h-8">
              <span className="flex h-5.5 w-5.5 items-center justify-center rounded bg-[var(--br-accent)] text-[10px] font-semibold text-white">
                {getInitials(displayName)}
              </span>
              <span className="hidden md:inline max-w-[130px] truncate text-xs font-medium">
                {displayName}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="text-xs font-semibold text-[var(--br-text)]">{displayName}</p>
              <p className="text-[11px] font-normal text-[var(--br-text-secondary)]">{displayEmail}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <UserRound className="h-4 w-4 text-[var(--br-accent)]" />
              <span>Profile &amp; Appearance</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="h-4 w-4 text-[var(--br-text-secondary)]" />
              <span>Workspace Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={async () => {
                await signOutSession();
                router.push("/");
              }}
              className="text-[#D85C57] focus:text-[#D85C57]"
            >
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button asChild size="sm" className="h-8">
          <Link href="/projects/new">
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Create Project</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
