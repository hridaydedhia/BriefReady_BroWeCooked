"use client";

import React, { useState } from "react";
import { CheckCircle2, Edit3, Quote, ShieldAlert, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScopeClassificationBadge } from "@/components/shared/StatusBadges";
import { ScopeClassification, ScopeWatchRecord } from "@/types";
import { formatRelativeDate } from "@/lib/utils";

export function ScopeWatchCard({
  record,
  onOverride,
  onDecideChangeRequest,
}: {
  record: ScopeWatchRecord;
  onOverride: (newClassification: ScopeClassification, reason: string) => void;
  onDecideChangeRequest: (decision: "accept" | "dismiss", dismissReason?: string) => void;
}) {
  const [overriding, setOverriding] = useState(false);
  const [overrideClass, setOverrideClass] = useState<ScopeClassification>(
    record.leadOverrideClassification || record.aiClassification
  );
  const [overrideReason, setOverrideReason] = useState("");
  const [dismissing, setDismissing] = useState(false);
  const [dismissReason, setDismissReason] = useState("");

  const effectiveClassification =
    record.leadOverrideClassification || record.aiClassification;

  return (
    <Card
      className={
        effectiveClassification === "New / out of scope"
          ? "border-[#E7AD42]/50"
          : ""
      }
    >
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <ScopeClassificationBadge classification={effectiveClassification} />
              {record.leadOverrideClassification && (
                <Badge variant="outline">Lead Overridden</Badge>
              )}
              {record.changeRequestStatus !== "None" && (
                <Badge
                  variant={
                    record.changeRequestStatus.startsWith("Accepted")
                      ? "success"
                      : record.changeRequestStatus === "Dismissed"
                        ? "destructive"
                        : "warning"
                  }
                >
                  Change Request: {record.changeRequestStatus}
                </Badge>
              )}
            </div>
            <p className="text-xs text-[var(--br-accent)] font-medium">{record.projectTitle}</p>
          </div>
          <span className="text-xs text-[var(--br-muted)] tabular-nums">
            {formatRelativeDate(record.date)}
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--br-text-secondary)]">
              New Client Request
            </p>
            <p className="text-sm text-[var(--br-text)] leading-relaxed">
              {record.newClientRequest}
            </p>
          </div>

          <div className="rounded-lg border border-[#5DAA79]/25 bg-[#5DAA79]/[0.06] p-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3A7D53] flex items-center gap-1.5">
              <Quote className="h-3 w-3" />
              <span>Matching Confirmed Quote</span>
            </p>
            <p className="text-xs italic text-[var(--br-text)] leading-relaxed">
              {record.matchingConfirmedQuote
                ? `"${record.matchingConfirmedQuote}"`
                : "No direct Confirmed quote matches this capability."}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3 text-xs text-[var(--br-text-secondary)]">
          <span className="font-semibold text-[var(--br-accent)]">Analysis Reason: </span>
          {record.reason}
        </div>

        {record.overrideLog && (
          <div className="rounded-lg border border-[#3478C8]/25 bg-[#3478C8]/[0.06] p-3 text-xs text-[var(--br-text)]">
            <span className="font-semibold text-[var(--br-accent)]">Override Audit Log: </span>
            {record.overrideLog}
          </div>
        )}

        {record.dismissReason && (
          <div className="rounded-lg border border-[#D85C57]/30 bg-[#D85C57]/[0.08] p-3 text-xs text-[var(--br-text)]">
            <span className="font-semibold text-[#B83E39]">Dismissal Reason: </span>
            {record.dismissReason}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--br-border)]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setOverriding((v) => !v)}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Override Classification</span>
          </Button>

          {record.changeRequestStatus === "Pending Review" && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setDismissing((v) => !v)}
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Dismiss Request</span>
              </Button>
              <Button
                type="button"
                variant="success"
                size="sm"
                onClick={() => onDecideChangeRequest("accept")}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Accept → Add to Brief v2</span>
              </Button>
            </div>
          )}
        </div>

        {overriding && (
          <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5 space-y-3">
            <p className="text-xs font-semibold text-[var(--br-text)]">
              Log Project Lead Classification Override
            </p>
            <div className="grid gap-2.5 sm:grid-cols-[220px_1fr_auto]">
              <Select
                value={overrideClass}
                onValueChange={(v) => setOverrideClass(v as ScopeClassification)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Within scope">Within scope</SelectItem>
                  <SelectItem value="Clarification of existing item">
                    Clarification of existing item
                  </SelectItem>
                  <SelectItem value="New / out of scope">New / out of scope</SelectItem>
                </SelectContent>
              </Select>
              <Input
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Reason for overriding suggestion..."
              />
              <Button
                type="button"
                size="sm"
                disabled={!overrideReason.trim()}
                onClick={() => {
                  onOverride(overrideClass, overrideReason.trim());
                  setOverrideReason("");
                  setOverriding(false);
                }}
              >
                Save Override
              </Button>
            </div>
          </div>
        )}

        {dismissing && (
          <div className="rounded-lg border border-[#D85C57]/30 bg-[#D85C57]/[0.06] p-3.5 space-y-2.5">
            <p className="text-xs font-semibold text-[#B83E39] flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" />
              Record Dismissal Reason
            </p>
            <div className="flex gap-2">
              <Input
                value={dismissReason}
                onChange={(e) => setDismissReason(e.target.value)}
                placeholder="e.g., Deferred to Phase 4 roadmap after current launch..."
              />
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={!dismissReason.trim()}
                onClick={() => {
                  onDecideChangeRequest("dismiss", dismissReason.trim());
                  setDismissReason("");
                  setDismissing(false);
                }}
              >
                Confirm Dismiss
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
