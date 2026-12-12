"use client";

import React, { useState } from "react";
import { CheckCheck, Paperclip, Search, Send } from "lucide-react";
import { DeveloperAppShell } from "@/components/layout/DeveloperAppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeveloperStore } from "@/hooks/useDeveloperStore";
import { cn, formatRelativeDate, getInitials } from "@/lib/utils";

export default function DeveloperMessagesPage() {
  const { threads, sendThreadMessage, markThreadRead } = useDeveloperStore();

  const [filterType, setFilterType] = useState<
    "all" | "client-direct" | "specialist-internal"
  >("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(threads[0]?.id || "");
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<string | null>(null);

  const visibleThreads = threads.filter((t) => {
    const matchesType = filterType === "all" || t.threadType === filterType;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.participantName.toLowerCase().includes(q) ||
      t.projectTitle.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const activeThread = threads.find((t) => t.id === selectedId) || visibleThreads[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || (!draft.trim() && !attachment)) return;
    sendThreadMessage(
      activeThread.id,
      draft.trim() || `Shared attachment: ${attachment}`,
      attachment || undefined
    );
    setDraft("");
    setAttachment(null);
  };

  return (
    <DeveloperAppShell
      title="Messages"
      subtitle="Direct client communication and Lead visibility across all specialist team threads"
    >
      <div className="space-y-4">
        <Tabs
          value={filterType}
          onValueChange={(v) => setFilterType(v as typeof filterType)}
        >
          <TabsList>
            <TabsTrigger value="all">All Threads ({threads.length})</TabsTrigger>
            <TabsTrigger value="client-direct">Client Direct</TabsTrigger>
            <TabsTrigger value="specialist-internal">
              Specialist Team Threads (Lead View)
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="grid gap-5 lg:grid-cols-[330px_1fr] min-h-[580px]">
          <Card className="flex flex-col p-4 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--br-muted)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search threads..."
                className="h-9 pl-9 text-xs"
              />
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto">
              {visibleThreads.map((thr) => (
                <button
                  key={thr.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(thr.id);
                    markThreadRead(thr.id);
                  }}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition-all",
                    activeThread?.id === thr.id
                      ? "border-[var(--br-accent)] bg-[var(--br-accent-soft)]"
                      : "border-[var(--br-border)] bg-[var(--br-surface-alt)] hover:border-[var(--br-border-strong)]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--br-accent)] text-xs font-bold text-white">
                        {getInitials(thr.participantName)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--br-text)]">
                          {thr.participantName}
                        </p>
                        <p className="truncate text-[11px] font-medium text-[var(--br-accent)]">
                          {thr.projectTitle}
                        </p>
                      </div>
                    </div>
                    {thr.unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--br-accent)] px-1.5 text-[10px] font-bold text-white tabular-nums">
                        {thr.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 truncate text-[11px] text-[var(--br-text-secondary)]">
                    {thr.messages[thr.messages.length - 1]?.content}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          {activeThread && (
            <Card className="flex flex-col overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--br-border)] bg-[var(--br-surface)] px-5 py-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[var(--br-text)]">
                      {activeThread.participantName}
                    </h2>
                    <Badge
                      variant={
                        activeThread.threadType === "client-direct"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {activeThread.threadType === "client-direct"
                        ? "Client Thread"
                        : "Specialist Thread"}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--br-muted)]">
                    {activeThread.participantRole} · {activeThread.projectTitle}
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5 max-h-[420px]">
                {activeThread.messages.map((msg) => {
                  const isMine = msg.senderRole === "lead";
                  return (
                    <div
                      key={msg.id}
                      className={cn("flex flex-col gap-1", isMine ? "items-end" : "items-start")}
                    >
                      <div className="flex items-center gap-2 text-[11px] text-[var(--br-muted)] tabular-nums">
                        <span>{msg.senderName}</span>
                        <span>·</span>
                        <span>{formatRelativeDate(msg.timestamp)}</span>
                        {isMine && (
                          <CheckCheck
                            className={cn(
                              "h-3.5 w-3.5",
                              msg.readByRecipient ? "text-[#5DAA79]" : "text-[var(--br-muted)]"
                            )}
                          />
                        )}
                      </div>
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                          isMine
                            ? "bg-[var(--br-accent)] text-white"
                            : "border border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text)]"
                        )}
                      >
                        <p>{msg.content}</p>
                        {msg.attachmentName && (
                          <p
                            className={cn(
                              "mt-1.5 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs",
                              isMine
                                ? "border-white/25 bg-white/15 text-white"
                                : "border-[var(--br-border)] bg-[var(--br-surface)] text-[var(--br-accent)]"
                            )}
                          >
                            <Paperclip className="h-3 w-3" />
                            <span>{msg.attachmentName}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="border-t border-[var(--br-border)] bg-[var(--br-surface-alt)] p-4 space-y-2"
              >
                {attachment && (
                  <div className="flex items-center justify-between rounded-lg border border-[var(--br-accent)]/30 bg-[var(--br-accent-soft)] px-3 py-1.5 text-xs text-[var(--br-text)]">
                    <span>Attached: {attachment}</span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="font-medium text-[#D85C57] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--br-border)] bg-[var(--br-surface)] text-[var(--br-muted)] hover:border-[var(--br-accent)] hover:text-[var(--br-accent)]">
                    <Paperclip className="h-4 w-4" />
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setAttachment(f.name);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${activeThread.participantName}...`}
                  />
                  <Button type="submit" disabled={!draft.trim() && !attachment}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </DeveloperAppShell>
  );
}
