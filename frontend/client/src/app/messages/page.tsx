"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  MessageSquare,
  Paperclip,
  Search,
  Send,
  UserRound,
} from "lucide-react";
import { ClientAppShell } from "@/components/layout/ClientAppShell";
import { MessageBubble } from "@/components/shared/MessageBubble";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useClientStore } from "@/hooks/useClientStore";
import { cn, formatRelativeDate, getInitials } from "@/lib/utils";

export default function MessagesPage() {
  const { conversations, freelancers, sendMessage, markConversationRead } =
    useClientStore();

  const [selectedId, setSelectedId] = useState(conversations[0]?.id || "");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [pendingAttachment, setPendingAttachment] = useState<string | null>(null);

  useEffect(() => {
    if (conversations.length === 0) {
      setSelectedId("");
    } else if (!conversations.some((c) => c.id === selectedId)) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  const filteredConversations = conversations.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.participantName.toLowerCase().includes(q) ||
      c.projectTitle.toLowerCase().includes(q)
    );
  });

  const activeConversation =
    conversations.find((c) => c.id === selectedId) || conversations[0];

  const matchedFreelancer = freelancers.find(
    (f) => f.name === activeConversation?.participantName
  );

  const handleSelectConversation = (id: string) => {
    setSelectedId(id);
    markConversationRead(id);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || (!draft.trim() && !pendingAttachment)) return;
    sendMessage(
      activeConversation.id,
      draft.trim() || `Shared attachment: ${pendingAttachment}`,
      pendingAttachment || undefined
    );
    setDraft("");
    setPendingAttachment(null);
  };

  const handleAttachmentPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPendingAttachment(file.name);
    }
    e.target.value = "";
  };

  return (
    <ClientAppShell
      title="Messages"
      subtitle="Direct communication with your shortlisted and assigned specialists"
    >
      <div className="grid gap-5 lg:grid-cols-[320px_1fr] min-h-[620px]">
        <Card className="flex flex-col overflow-hidden p-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--br-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="h-9 pl-9 text-xs"
            />
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--br-text-secondary)]">
                {conversations.length === 0
                  ? "No conversations yet. Messages appear automatically once a specialist is assigned to a project."
                  : "No conversations match your search."}
              </p>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = conv.id === activeConversation?.id;
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv.id)}
                    className={cn(
                      "w-full rounded-lg border p-3 text-left transition-all",
                      isSelected
                        ? "border-[var(--br-accent)] bg-[var(--br-accent-soft)]"
                        : "border-[var(--br-border)] bg-[var(--br-surface)] hover:bg-[var(--br-surface-alt)]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3E4A5B] text-xs font-semibold text-white">
                          {getInitials(conv.participantName)}
                          {conv.participantOnline && (
                            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--br-surface)] bg-[#5DAA79]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--br-text)]">
                            {conv.participantName}
                          </p>
                          <p className="truncate text-[11px] font-medium text-[var(--br-accent)]">
                            {conv.projectTitle}
                          </p>
                        </div>
                      </div>

                      {conv.unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--br-accent)] px-1.5 text-[10px] font-bold text-white tabular-nums">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>

                    {lastMsg && (
                      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[var(--br-text-secondary)]">
                        <span className="truncate">{lastMsg.content}</span>
                        <span className="shrink-0 tabular-nums text-[var(--br-muted)]">
                          {formatRelativeDate(conv.lastMessageAt)}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {!activeConversation ? (
          <EmptyState
            icon={MessageSquare}
            title="Select a conversation"
            description="Choose a specialist thread from the left to view messages."
          />
        ) : (
          <Card className="flex flex-col overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--br-border)] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3E4A5B] text-xs font-semibold text-white">
                  {getInitials(activeConversation.participantName)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[var(--br-text)]">
                      {activeConversation.participantName}
                    </h2>
                    <Badge
                      variant={
                        activeConversation.participantOnline ? "success" : "secondary"
                      }
                    >
                      {activeConversation.participantOnline ? "Online" : "Offline"}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--br-text-secondary)]">
                    {activeConversation.participantTitle}
                    {matchedFreelancer ? ` · ${matchedFreelancer.timezone}` : ""}
                  </p>
                </div>
              </div>

              <Button asChild variant="outline" size="sm">
                <Link href={`/projects/${activeConversation.projectId}`}>
                  <UserRound className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                  <span>Open Project Workspace</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 max-h-[450px] bg-[var(--br-surface-alt)]/50">
              {activeConversation.messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="border-t border-[var(--br-border)] bg-[var(--br-surface)] p-4 space-y-2.5"
            >
              {pendingAttachment && (
                <div className="flex items-center justify-between rounded-md border border-[var(--br-accent)]/30 bg-[var(--br-accent-soft)] px-3 py-1.5 text-xs text-[var(--br-text)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Paperclip className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                    Attached: {pendingAttachment}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPendingAttachment(null)}
                    className="text-[var(--br-muted)] hover:text-[#D85C57]"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text-secondary)] transition-colors hover:bg-[var(--br-surface)] hover:text-[var(--br-text)]">
                  <Paperclip className="h-4 w-4" />
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleAttachmentPick}
                  />
                </label>
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeConversation.participantName}...`}
                />
                <Button
                  type="submit"
                  disabled={!draft.trim() && !pendingAttachment}
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </ClientAppShell>
  );
}
