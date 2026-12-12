"use client";

import React from "react";
import { AlertCircle, CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScopeChangeRequest } from "@/types";
import { formatRelativeDate } from "@/lib/utils";

interface ScopeChangeAlertCardProps {
  request: ScopeChangeRequest;
  onRespond: (requestId: string, decision: "accepted" | "rejected") => void;
}

export function ScopeChangeAlertCard({
  request,
  onRespond,
}: ScopeChangeAlertCardProps) {
  return (
    <Card className="border-[#E7AD42]/45 bg-[var(--br-surface)]">
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="warning">
                <ShieldAlert className="h-3 w-3" />
                <span>Scope Protection Warning</span>
              </Badge>
              {request.status === "accepted" && (
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Accepted as Addendum</span>
                </Badge>
              )}
              {request.status === "rejected" && (
                <Badge variant="destructive">
                  <XCircle className="h-3 w-3" />
                  <span>Rejected · Original Scope Preserved</span>
                </Badge>
              )}
            </div>
            <h4 className="text-base font-semibold text-[var(--br-text)]">{request.title}</h4>
            <p className="text-xs text-[var(--br-text-secondary)] tabular-nums">
              {request.requestedBy} · {formatRelativeDate(request.requestedAt)}
            </p>
          </div>
          <Badge variant="secondary">{request.timelineImpact}</Badge>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-[#5DAA79]/30 bg-[#5DAA79]/10 p-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3A7D53]">
              Confirmed Requirement: {request.affectedRequirementTitle}
            </p>
            <p className="text-xs italic text-[var(--br-text)] leading-relaxed">
              &ldquo;{request.originalConfirmedText}&rdquo;
            </p>
          </div>

          <div className="rounded-lg border border-[#E7AD42]/35 bg-[#E7AD42]/10 p-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A47218]">
              Requested Addition Beyond Scope
            </p>
            <p className="text-xs text-[var(--br-text)] leading-relaxed">
              {request.proposedChangeText}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] px-3.5 py-2.5 text-xs text-[var(--br-text-secondary)]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7AD42]" />
          <span>{request.impactSummary}</span>
        </div>

        {request.status === "pending" && (
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => onRespond(request.id, "rejected")}
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Reject Scope Change</span>
            </Button>
            <Button
              type="button"
              variant="success"
              size="sm"
              onClick={() => onRespond(request.id, "accepted")}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Accept as Addendum</span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
