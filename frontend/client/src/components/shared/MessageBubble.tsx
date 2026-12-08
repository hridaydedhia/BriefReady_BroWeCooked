import React from "react";
import { Paperclip } from "lucide-react";
import { ChatMessage } from "@/types";
import { cn, formatRelativeDate } from "@/lib/utils";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isClient = message.senderRole === "client";

  return (
    <div className={cn("flex flex-col gap-1", isClient ? "items-end" : "items-start")}>
      <div className="flex items-center gap-2 text-[11px] text-[var(--br-muted)] px-1">
        <span className="font-medium text-[var(--br-text-secondary)]">{message.senderName}</span>
        <span>·</span>
        <span className="tabular-nums">{formatRelativeDate(message.timestamp)}</span>
      </div>
      <div
        className={cn(
          "max-w-[85%] sm:max-w-[72%] rounded-xl px-4 py-2.5 text-sm leading-relaxed",
          isClient
            ? "bg-[var(--br-accent)] text-white shadow-exec"
            : "bg-[var(--br-surface)] border border-[var(--br-border)] text-[var(--br-text)] shadow-exec"
        )}
      >
        <p>{message.content}</p>
        {message.attachmentName && (
          <div
            className={cn(
              "mt-2 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs",
              isClient
                ? "border-white/25 bg-white/15 text-white"
                : "border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-accent)]"
            )}
          >
            <Paperclip className="h-3 w-3" />
            <span>{message.attachmentName}</span>
          </div>
        )}
      </div>
    </div>
  );
}
