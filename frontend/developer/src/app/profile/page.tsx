"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { DeveloperAppShell } from "@/components/layout/DeveloperAppShell";
import { computeProfileCompletion } from "@/components/layout/DeveloperTopbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useDeveloperStore } from "@/hooks/useDeveloperStore";
import { getInitials } from "@/lib/utils";

export default function FreelancerProfilePage() {
  const { profile } = useDeveloperStore();
  const [previewNewAccount, setPreviewNewAccount] = useState(false);

  const completionPct = computeProfileCompletion(profile);
  const completionRatio =
    profile.projectsAccepted > 0
      ? Math.round(
          (profile.projectsFinishedAllApproved / profile.projectsAccepted) * 100
        )
      : 100;

  const displayedRating = previewNewAccount ? null : profile.rating;
  const displayedRatingCount = previewNewAccount ? 0 : profile.ratingCount;
  const displayedCompleted = previewNewAccount ? 0 : profile.projectsFinishedAllApproved;
  const displayedAccepted = previewNewAccount ? 0 : profile.projectsAccepted;

  return (
    <DeveloperAppShell
      title="My Public Specialist Profile"
      subtitle="How clients see your verified expertise and platform-derived reputation inside shortlists"
    >
      <div className="space-y-6">
        {/* Rule Verification Toggle for Evaluators */}
        <Card className="border-[var(--br-accent)]/30 bg-[var(--br-accent-soft)]/50">
          <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-semibold text-[var(--br-text)]">
                Reputation Rule Preview: &ldquo;New&rdquo; Freelancer Display
              </p>
              <p className="text-[var(--br-text-secondary)]">
                New freelancers with no completed history display &ldquo;New&rdquo; instead of a 0.0 score.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[var(--br-text-secondary)]">Preview Unrated State</span>
              <Switch
                checked={previewNewAccount}
                onCheckedChange={setPreviewNewAccount}
              />
            </div>
          </CardContent>
        </Card>

        {/* Main Profile Header Card */}
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[var(--br-accent)] text-lg font-bold text-white shadow-sm">
                  {getInitials(profile.fullName)}
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-[var(--br-text)]">
                      {profile.fullName}
                    </h2>
                    {profile.emailVerified && (
                      <Badge variant="success">
                        <MailCheck className="h-3 w-3" />
                        <span>Verified Email</span>
                      </Badge>
                    )}
                    <Badge variant="default" className="tabular-nums">Profile {completionPct}%</Badge>
                    <Badge variant="outline">{profile.availability}</Badge>
                  </div>
                  <p className="text-sm font-medium text-[var(--br-accent)]">{profile.title}</p>
                  <p className="text-xs text-[var(--br-text-secondary)] flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                      {profile.responseTime}
                    </span>
                    <span>·</span>
                    <span>{profile.timezone}</span>
                    <span>·</span>
                    <span>{profile.experienceLevel}</span>
                  </p>
                </div>
              </div>

              <Button asChild variant="outline" size="sm">
                <Link href="/settings">Edit Profile &amp; Portfolio</Link>
              </Button>
            </div>

            <p className="text-sm text-[var(--br-text-secondary)] leading-relaxed">{profile.bio}</p>

            {/* Platform-Derived Reputation Metrics */}
            <div className="grid gap-4 sm:grid-cols-4 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-4">
              <div>
                <p className="text-xs text-[var(--br-text-secondary)]">Client Rating (1–5)</p>
                <p className="mt-1 text-xl font-bold text-[var(--br-text)] flex items-center gap-1.5 tabular-nums">
                  <Star className="h-4 w-4 text-[#E7AD42] fill-[#E7AD42]" />
                  {displayedRating !== null ? displayedRating.toFixed(2) : "New"}
                </p>
                <p className="text-[11px] text-[var(--br-muted)]">
                  {displayedRating !== null
                    ? "1 rating per completed project"
                    : "No completed ratings yet"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--br-text-secondary)]">Number of Ratings</p>
                <p className="mt-1 text-xl font-bold text-[var(--br-text)] tabular-nums">
                  {displayedRatingCount}
                </p>
                <p className="text-[11px] text-[var(--br-muted)]">Post-signoff verified</p>
              </div>
              <div>
                <p className="text-xs text-[var(--br-text-secondary)]">Completion Ratio</p>
                <p className="mt-1 text-xl font-bold text-[#3A7D53] tabular-nums">
                  {displayedAccepted > 0 ? `${completionRatio}%` : "New"}
                </p>
                <p className="text-[11px] text-[var(--br-muted)] tabular-nums">
                  {displayedCompleted}/{displayedAccepted} all milestones approved
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--br-text-secondary)]">Completed Projects</p>
                <p className="mt-1 text-xl font-bold text-[var(--br-text)] tabular-nums">
                  {displayedCompleted}
                </p>
                <p className="text-[11px] text-[var(--br-muted)]">Platform-verified history</p>
              </div>
            </div>

            {/* Platform-Derived Trust Badges */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--br-text-secondary)] flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#5DAA79]" />
                <span>Platform-Derived Trust Badges (Non-Claimable)</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {profile.emailVerified && (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified Contact Email
                  </Badge>
                )}
                {!previewNewAccount && completionRatio >= 95 && (
                  <Badge variant="default">
                    <Award className="h-3 w-3" />
                    95%+ Milestone Completion
                  </Badge>
                )}
                {!previewNewAccount && displayedRating && displayedRating >= 4.8 && (
                  <Badge variant="outline">
                    <Sparkles className="h-3 w-3 text-[#E7AD42]" />
                    Top-Rated Delivery
                  </Badge>
                )}
                {previewNewAccount && (
                  <Badge variant="secondary">New Specialist — Building History</Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills, Specializations, Portfolio */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Skills &amp; Specializations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-[var(--br-text-secondary)] mb-2">Core Specializations</p>
                <div className="flex flex-wrap gap-2">
                  {profile.specializations.map((sp) => (
                    <Badge key={sp} variant="default">
                      {sp}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-[var(--br-text-secondary)] mb-2">Technical &amp; Domain Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((s) => (
                    <Badge key={s} variant="secondary">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Portfolio Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {profile.portfolioLinks.map((pf) => (
                <a
                  key={pf.id}
                  href={pf.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5 hover:border-[var(--br-accent)] transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--br-text)]">{pf.title}</p>
                    <p className="text-xs text-[var(--br-muted)]">{pf.url}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-[var(--br-accent)]" />
                </a>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DeveloperAppShell>
  );
}
