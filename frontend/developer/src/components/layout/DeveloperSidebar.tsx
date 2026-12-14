"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  Eye,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MailCheck,
  MessageSquare,
  Settings,
  ShieldAlert,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useDeveloperStore } from "@/hooks/useDeveloperStore";
import { BriefReadyLogo } from "@/components/shared/BriefReadyLogo";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badgeCount?: number;
}

export function DeveloperSidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}) {
  const pathname = usePathname();
  const { profile, invitations, notifications, threads, logoutFreelancer } =
    useDeveloperStore();

  const pendingInvites = invitations.filter(
    (i) => i.projectStatus === "Shortlisting" || i.projectStatus === "Awaiting Proposal"
  ).length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const unreadMsgs = threads.reduce((acc, t) => acc + t.unreadCount, 0);

  const navGroups: { title: string; items: NavItem[] }[] = [
    {
      title: "Specialist Home",
      items: [
        { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
        {
          label: "Project Invitations",
          href: "/invitations",
          icon: MailCheck,
          badgeCount: pendingInvites,
        },
        { label: "My Proposals", href: "/proposals", icon: FileText },
      ],
    },
    {
      title: "Delivery & Scope",
      items: [
        { label: "Active Projects", href: "/projects", icon: FolderKanban },
        { label: "Team Workspace", href: "/team", icon: Users },
        { label: "Milestones", href: "/milestones", icon: CheckCircle2 },
        { label: "Reviews and Feedback", href: "/reviews", icon: Eye },
        { label: "Scope Watch", href: "/scope-watch", icon: ShieldAlert },
      ],
    },
    {
      title: "Communication & Account",
      items: [
        {
          label: "Messages",
          href: "/messages",
          icon: MessageSquare,
          badgeCount: unreadMsgs,
        },
        {
          label: "Notifications",
          href: "/notifications",
          icon: Bell,
          badgeCount: unreadNotifs,
        },
        { label: "My Profile", href: "/profile", icon: UserRound },
        { label: "Settings", href: "/settings", icon: Settings },
      ],
    },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const displayName =
    profile.fullName?.trim() || profile.contactEmail?.split("@")[0] || "Specialist";

  const content = (
    <aside
      style={{
        backgroundColor: "var(--br-sidebar)",
        borderColor: "var(--br-sidebar-border)",
      }}
      className="flex h-full w-[252px] flex-col border-r text-[#F4F8FF] transition-colors duration-200"
    >
      <div className="flex items-center justify-between px-5 h-14 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <BriefReadyLogo tone="light" className="h-6" />
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#CBD5E1]">
            Developer
          </span>
        </Link>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-[#CBD5E1] hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Developer navigation">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#94A3B8]">
              {group.title}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  style={
                    active
                      ? {
                          backgroundColor: "var(--br-sidebar-active)",
                          color: "#FFFFFF",
                        }
                      : undefined
                  }
                  className={cn(
                    "group relative flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150",
                    active
                      ? "shadow-sm"
                      : "text-[#CBD5E1] hover:bg-white/[0.08] hover:text-white"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#5A9BE0]"
                    />
                  )}
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        active ? "text-[#8EC5FF]" : "text-[#94A3B8] group-hover:text-white"
                      )}
                      strokeWidth={1.85}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badgeCount === "number" && item.badgeCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#3478C8] px-1.5 text-[11px] font-semibold text-white tabular-nums">
                      {item.badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-lg bg-white/[0.07] px-2.5 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3478C8] text-xs font-semibold text-white">
            {getInitials(displayName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{displayName}</p>
            <p className="truncate text-[11px] text-[#CBD5E1]">{profile.availability}</p>
          </div>
          <Link
            href="/login"
            onClick={() => logoutFreelancer()}
            title="Sign out"
            className="rounded-md p-1.5 text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block lg:shrink-0">{content}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#202B3C]/50 backdrop-blur-[2px]" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );

  function isRouteActive(href: string) {
    return isActive(href);
  }
}
