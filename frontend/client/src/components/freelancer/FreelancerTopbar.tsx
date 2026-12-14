"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Menu, UploadCloud, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { useUnifiedWorkspace } from "@/hooks/useClientStore";
import { getInitials } from "@/lib/utils";

export function FreelancerTopbar({
  onOpenMobileMenu,
  title,
  subtitle,
}: {
  onOpenMobileMenu: () => void;
  title?: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const { authSession, freelancerProfile, signOutSession } = useUnifiedWorkspace();

  const displayName =
    freelancerProfile.fullName?.trim() ||
    authSession?.displayName?.trim() ||
    authSession?.email?.split("@")[0] ||
    "Specialist";
  const displayEmail = freelancerProfile.contactEmail?.trim() || authSession?.email || "";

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

        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-[var(--br-text)]">
            {title || "Developer Portal"}
          </h1>
          {subtitle && (
            <p className="hidden sm:block truncate text-xs text-[var(--br-text-secondary)]">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <DemoPersonaSwitcher />
        <ThemeSelector />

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
            <DropdownMenuItem onClick={() => router.push("/freelancer/milestones")}>
              <UploadCloud className="h-4 w-4 text-[var(--br-accent)]" />
              <span>Milestones &amp; Previews</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/freelancer/reviews")}>
              <Eye className="h-4 w-4 text-[var(--br-info)]" />
              <span>Visual Feedback Queue</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/freelancer/onboarding")}>
              <UserRound className="h-4 w-4 text-[var(--br-text-secondary)]" />
              <span>Specialist Profile</span>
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
          <Link href="/freelancer/milestones">
            <UploadCloud className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Submit Preview</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
