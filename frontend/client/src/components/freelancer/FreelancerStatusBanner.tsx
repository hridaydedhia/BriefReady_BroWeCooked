"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock,
  FileEdit,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FreelancerOnboardingProfile } from "@/types";
import { formatShortDate } from "@/lib/utils";

interface FreelancerStatusBannerProps {
  profile: FreelancerOnboardingProfile;
  onEditResubmit?: () => void;
}

export function FreelancerStatusBanner({
  profile,
  onEditResubmit,
}: FreelancerStatusBannerProps) {
  if (profile.status === "pending_review") {
    return (
      <Card className="border-[#E7AD42]/45 bg-[#E7AD42]/[0.07]">
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E7AD42]" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[var(--br-text)]">
                  Profile Submitted for Admin Review
                </p>
                <Badge variant="warning">
                  pending_review · {profile.profileCompletion}%
                </Badge>
              </div>
              <p className="text-xs text-[var(--br-muted)] leading-relaxed">
                Your profile ({profile.profileCompletion}% complete) is in review
                {profile.submittedAt
                  ? ` (submitted ${formatShortDate(profile.submittedAt)})`
                  : ""}
                . Complete all 6 sections to 100% to auto-activate immediately, or enter your Freelancer Dashboard now to view client appointments.
              </p>
            </div>
          </div>
          {onEditResubmit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onEditResubmit}
              className="shrink-0"
            >
              <FileEdit className="h-3.5 w-3.5" />
              <span>Edit Draft</span>
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (profile.status === "rejected") {
    return (
      <Card className="border-[#D85C57]/45 bg-[#D85C57]/[0.07]">
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D85C57]" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[var(--br-text)]">
                  Profile Requires Updates
                </p>
                <Badge variant="destructive">rejected</Badge>
              </div>
              <p className="text-xs text-[var(--br-text)] leading-relaxed">
                <strong>Admin Feedback:</strong>{" "}
                {profile.rejectionReason ||
                  "Please review your profile details, resume, and project experience before resubmitting."}
              </p>
              <p className="text-xs text-[var(--br-text-secondary)]">
                Update the requested sections below and resubmit your profile for review.
              </p>
            </div>
          </div>
          {onEditResubmit && (
            <Button
              type="button"
              size="sm"
              onClick={onEditResubmit}
              className="shrink-0"
            >
              <span>Edit &amp; Resubmit</span>
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (profile.status === "suspended") {
    return (
      <Card className="border-[#D85C57]/50 bg-[#D85C57]/[0.09]">
        <CardContent className="flex items-start gap-3 p-5">
          <Ban className="mt-0.5 h-5 w-5 shrink-0 text-[#D85C57]" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-[var(--br-text)]">
                Freelancer Profile Suspended
              </p>
              <Badge variant="destructive">suspended</Badge>
            </div>
            <p className="text-xs text-[var(--br-text-secondary)] leading-relaxed">
              {profile.suspensionReason ||
                "Your freelancer profile has been suspended by an administrator. Workspace and project acceptance access are disabled."}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (profile.status === "approved") {
    return (
      <Card className="border-[#5DAA79]/45 bg-[#5DAA79]/[0.07]">
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#5DAA79]" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[var(--br-text)]">
                  Freelancer Profile Approved
                </p>
                <Badge variant="success">approved</Badge>
              </div>
              <p className="text-xs text-[var(--br-text-secondary)]">
                Your profile is verified. You can access your freelancer dashboard and accept projects.
              </p>
            </div>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link href="/freelancer/dashboard">
              <span>Enter Freelancer Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-[var(--br-accent)]/30 bg-[var(--br-accent-soft)]">
      <CardContent className="flex items-start gap-3 p-5">
        <FileEdit className="mt-0.5 h-5 w-5 shrink-0 text-[var(--br-accent)]" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[var(--br-text)]">
              Draft Profile — Complete Onboarding
            </p>
            <Badge variant="default">draft</Badge>
          </div>
          <p className="text-xs text-[var(--br-text-secondary)]">
            Save your progress anytime as a draft, or submit your completed profile for administrator approval.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
