import React from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, CheckCircle2, UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ProjectInvitation } from "@/types";
import { formatShortDate } from "@/lib/utils";

export function InvitationCard({ invitation }: { invitation: ProjectInvitation }) {
  return (
    <Card interactive>
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{invitation.category}</Badge>
              <Badge
                variant={
                  invitation.projectStatus === "Selected"
                    ? "success"
                    : invitation.projectStatus === "Declined"
                      ? "destructive"
                      : "default"
                }
              >
                {invitation.projectStatus}
              </Badge>
            </div>
            <h3 className="text-base font-semibold text-[var(--br-text)]">
              {invitation.projectTitle}
            </h3>
            <p className="text-xs text-[var(--br-text-secondary)] flex items-center gap-1.5">
              <UserRound className="h-3.5 w-3.5 text-[var(--br-accent)]" />
              <span>
                {invitation.clientName} · {invitation.clientCompany}
              </span>
            </p>
          </div>

          <span className="text-[11px] text-[var(--br-muted)] inline-flex items-center gap-1 tabular-nums">
            <CalendarDays className="h-3.5 w-3.5 text-[var(--br-muted)]" />
            Invited {formatShortDate(invitation.invitedAt)}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--br-text-secondary)] inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--br-accent)]" />
              Brief Clarity Indicator
            </span>
            <span className="font-semibold text-[var(--br-text)] tabular-nums">
              {invitation.clarityScore}%
            </span>
          </div>
          <Progress value={invitation.clarityScore} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {invitation.requiredSkills.map((skill) => (
            <Badge key={skill} variant="secondary" className="text-[11px]">
              {skill}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[var(--br-border)]">
          <span className="text-xs text-[var(--br-text-secondary)] tabular-nums">
            {invitation.confirmedRequirements.length} Confirmed ·{" "}
            {invitation.unclearRequirements.length + invitation.missingInformation.length} Open
          </span>
          <Button asChild size="sm" variant="outline">
            <Link href={`/invitations/${invitation.id}`}>
              <span>View Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
