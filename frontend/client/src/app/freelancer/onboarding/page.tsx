"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { RoleGuard } from "@/components/shared/RoleGuard";
import { BriefReadyLogo } from "@/components/shared/BriefReadyLogo";
import { ThemeSelector } from "@/components/theme/ThemeSelector";
import { LoadingState } from "@/components/shared/LoadingState";
import { Button } from "@/components/ui/button";
import { FreelancerStatusBanner } from "@/components/freelancer/FreelancerStatusBanner";
import { FreelancerOnboardingForm } from "@/components/freelancer/FreelancerOnboardingForm";
import { useUnifiedWorkspace } from "@/hooks/useClientStore";
import { fetchMyFreelancerProfile } from "@/services/freelancerOnboardingService";
import { FreelancerOnboardingProfile } from "@/types";

function FreelancerOnboardingContent() {
  const router = useRouter();
  const { authSession, setAuthenticatedSession, signOutSession } =
    useUnifiedWorkspace();

  const [profile, setProfile] = useState<FreelancerOnboardingProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editingAllowedInReview, setEditingAllowedInReview] = useState(false);

  const authUserId = authSession?.userId;

  useEffect(() => {
    if (!authUserId) return;
    let active = true;
    fetchMyFreelancerProfile()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        if (authSession && authSession.freelancerStatus !== data.status) {
          setAuthenticatedSession({
            ...authSession,
            freelancerStatus: data.status,
          });
        }
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : "Unable to load onboarding profile"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // Only re-fetch when the authenticated user changes, not on status patch updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUserId]);

  const handleProfileUpdated = (updated: FreelancerOnboardingProfile) => {
    setProfile(updated);
    setEditingAllowedInReview(false);
    if (authSession) {
      setAuthenticatedSession({
        ...authSession,
        displayName: updated.fullName || authSession.displayName,
        freelancerStatus: updated.status,
      });
    }
  };

  const handleSignOut = async () => {
    await signOutSession();
    router.push("/login");
  };

  const isSuspended = profile?.status === "suspended";
  const isReadOnly =
    isSuspended ||
    (profile?.status === "pending_review" && !editingAllowedInReview);

  return (
    <div className="min-h-screen bg-[var(--br-bg)] text-[var(--br-text)]">
      <header className="border-b border-[var(--br-border)] bg-[var(--br-surface)] px-4 sm:px-8 py-3.5">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <Link href="/" className="flex items-center">
            <BriefReadyLogo tone="dark" className="h-7" priority />
          </Link>
          <div className="flex items-center gap-2.5">
            {profile && profile.status !== "suspended" && profile.status !== "rejected" && (
              <Button asChild size="sm">
                <Link href="/freelancer/dashboard">Freelancer Dashboard</Link>
              </Button>
            )}
            <ThemeSelector />
            <Button type="button" variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-8 py-8 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--br-accent)]">
            Freelancer Onboarding &amp; Profile Verification
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--br-text)]">
            Complete Your Specialist Profile
          </h1>
          <p className="text-xs sm:text-sm text-[var(--br-text-secondary)]">
            Save your progress as a draft or submit your profile for administrator approval to unlock project delivery.
          </p>
        </div>

        {loading ? (
          <LoadingState label="Loading your freelancer profile..." rows={4} />
        ) : loadError ? (
          <div className="rounded-xl border border-[#D85C57]/40 bg-[#D85C57]/10 p-5 text-sm text-[#B83E39]">
            {loadError}
          </div>
        ) : profile ? (
          <>
            <FreelancerStatusBanner
              profile={profile}
              onEditResubmit={
                profile.status === "rejected" || profile.status === "pending_review"
                  ? () => setEditingAllowedInReview(true)
                  : undefined
              }
            />

            {!isSuspended && (
              <FreelancerOnboardingForm
                initialProfile={profile}
                onProfileUpdated={handleProfileUpdated}
                readOnly={isReadOnly}
              />
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}

export default function FreelancerOnboardingPage() {
  return (
    <RoleGuard requiredRole="freelancer" requireApprovedFreelancer={false}>
      <FreelancerOnboardingContent />
    </RoleGuard>
  );
}
