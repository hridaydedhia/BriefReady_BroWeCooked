import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TeamMember } from "@/types";
import { getInitials } from "@/lib/utils";
import { Clock } from "lucide-react";

export function TeamMemberCard({ member }: { member: TeamMember }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--br-accent)] text-xs font-semibold text-white">
          {getInitials(member.name)}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[var(--br-text)]">{member.name}</p>
            {member.isLead && <Badge variant="default">Lead Specialist</Badge>}
            <Badge
              variant={member.availabilityStatus === "Online" ? "success" : "secondary"}
            >
              {member.availabilityStatus}
            </Badge>
          </div>
          <p className="text-xs text-[var(--br-text-secondary)]">{member.role}</p>
          <p className="text-xs font-medium text-[var(--br-accent)]">{member.specialty}</p>
          <p className="text-[11px] text-[var(--br-muted)] flex items-center gap-1 pt-0.5">
            <Clock className="h-3 w-3" />
            <span>{member.timezone}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
