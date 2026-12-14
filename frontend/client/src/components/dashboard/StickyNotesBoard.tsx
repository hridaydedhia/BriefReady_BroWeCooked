"use client";

import React, { useEffect, useState } from "react";
import { Calendar, GripVertical, Pin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  fetchWorkspaceNotesFromSupabase,
  syncWorkspaceNotesToSupabase,
} from "@/services/mvpPersistenceService";

export type NoteColor =
  | "amber"
  | "rose"
  | "sky"
  | "mint"
  | "lavender";
export type NoteStyle = "pastel" | "glass" | "paper";

export interface StickyNoteItem {
  id: string;
  title?: string;
  text: string;
  color: NoteColor;
  style: NoteStyle;
  pinned: boolean;
  reminderDate?: string;
  createdAt?: string;
  rotation: number;
}

const POSTIT_PALETTE: Record<
  NoteColor,
  {
    label: string;
    bg: string;
    border: string;
    text: string;
    muted: string;
    dot: string;
  }
> = {
  amber: {
    label: "Yellow",
    bg: "#FFF1A8",
    border: "#EAD575",
    text: "#352C0F",
    muted: "#6B5D2B",
    dot: "#F2D45B",
  },
  rose: {
    label: "Pink",
    bg: "#F8DDE3",
    border: "#E6BAC4",
    text: "#451A26",
    muted: "#7A4554",
    dot: "#EBACBA",
  },
  sky: {
    label: "Blue",
    bg: "#DCEBFF",
    border: "#BBD3F5",
    text: "#183052",
    muted: "#44628A",
    dot: "#9EC2F7",
  },
  mint: {
    label: "Green",
    bg: "#DDF0DD",
    border: "#B7DAB7",
    text: "#183B22",
    muted: "#426B4D",
    dot: "#A1D4A1",
  },
  lavender: {
    label: "Lavender",
    bg: "#E9E1F8",
    border: "#D0C0EE",
    text: "#2C1E47",
    muted: "#5C4B7D",
    dot: "#C6B2EC",
  },
};

const COLOR_KEYS: NoteColor[] = ["amber", "rose", "sky", "mint", "lavender"];
const EMPTY_NOTES: StickyNoteItem[] = [];

function normalizeNoteColor(raw: unknown): NoteColor {
  const val = String(raw || "");
  if (val in POSTIT_PALETTE) return val as NoteColor;
  return "amber";
}

function parseNotePayload(rawText: string, existingTitle?: string) {
  if (existingTitle) {
    return { title: existingTitle, body: rawText };
  }
  const lines = rawText.split("\n");
  if (lines.length > 1 && lines[0].startsWith("# ")) {
    return {
      title: lines[0].slice(2).trim(),
      body: lines.slice(1).join("\n").trim(),
    };
  }
  return { title: "", body: rawText };
}

export function StickyNotesBoard({
  storageKey,
  userId,
  initialNotes = EMPTY_NOTES,
}: {
  storageKey: string;
  userId?: string;
  initialNotes?: StickyNoteItem[];
}) {
  const [notes, setNotes] = useState<StickyNoteItem[]>(initialNotes);
  const [loadedKey, setLoadedKey] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newText, setNewText] = useState("");
  const [newColor, setNewColor] = useState<NoteColor>("amber");
  const [newReminder, setNewReminder] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadNotes() {
      try {
        if (userId) {
          const remote = await fetchWorkspaceNotesFromSupabase(userId);
          if (active && remote) {
            setNotes(
              remote.map((r) => {
                const parsed = parseNotePayload(String(r.text || ""));
                return {
                  id: String(r.id),
                  title: parsed.title,
                  text: parsed.body,
                  color: normalizeNoteColor(r.color),
                  style: "pastel",
                  pinned: Boolean(r.pinned),
                  reminderDate: (r.reminder_date as string | null) || undefined,
                  rotation: Number(r.rotation ?? 0),
                };
              })
            );
            setLoadedKey(storageKey);
            return;
          }
        }
        const saved = window.localStorage.getItem(storageKey);
        if (active) {
          if (saved) {
            const parsedList = JSON.parse(saved) as StickyNoteItem[];
            setNotes(
              parsedList.map((n) => ({
                ...n,
                color: normalizeNoteColor(n.color),
                style: "pastel",
              }))
            );
          } else {
            setNotes(initialNotes);
          }
        }
      } catch {
        if (active) setNotes(initialNotes);
      } finally {
        if (active) setLoadedKey(storageKey);
      }
    }

    void loadNotes();
    return () => {
      active = false;
    };
  }, [storageKey, userId, initialNotes]);

  useEffect(() => {
    if (loadedKey !== storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(notes));
    } catch {
      // ignore
    }
    if (userId) {
      const serialized = notes.map((n) => ({
        ...n,
        text: n.title?.trim() ? `# ${n.title.trim()}\n${n.text}` : n.text,
      }));
      void syncWorkspaceNotesToSupabase(userId, serialized);
    }
  }, [notes, storageKey, loadedKey, userId]);

  const sortedNotes = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim() && !newTitle.trim()) return;
    const rotations = [-1.4, 1.1, -0.7, 1.3, 0.5];
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const item: StickyNoteItem = {
      id: `note-${Date.now()}`,
      title: newTitle.trim() || undefined,
      text: newText.trim(),
      color: newColor,
      style: "pastel",
      pinned: false,
      reminderDate: newReminder || undefined,
      createdAt: today,
      rotation: rotations[notes.length % rotations.length],
    };
    setNotes((prev) => [item, ...prev]);
    setNewTitle("");
    setNewText("");
    setNewReminder("");
  };

  const handleDropOn = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    setNotes((prev) => {
      const fromIdx = prev.findIndex((n) => n.id === draggedId);
      const toIdx = prev.findIndex((n) => n.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
    setDraggedId(null);
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={addNote}
        className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-2.5"
      >
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Note title..."
          className="h-8 w-full sm:w-36 text-xs"
        />
        <Input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Write a quick reminder..."
          className="h-8 flex-1 min-w-[160px] text-xs"
        />
        <div
          className="flex items-center gap-1.5 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface)] px-2.5 h-8"
          aria-label="Post-it color selector"
        >
          {COLOR_KEYS.map((c) => {
            const swatch = POSTIT_PALETTE[c];
            return (
              <button
                key={c}
                type="button"
                title={swatch.label}
                aria-label={`Select ${swatch.label} Post-it color`}
                onClick={() => setNewColor(c)}
                className={cn(
                  "h-4 w-4 rounded-full border transition-transform",
                  newColor === c
                    ? "scale-120 border-[var(--br-text)] ring-1 ring-[var(--br-text)]/35"
                    : "border-white/25 opacity-80 hover:opacity-100"
                )}
                style={{ backgroundColor: swatch.bg }}
              />
            );
          })}
        </div>
        <Input
          type="date"
          aria-label="Optional reminder date"
          value={newReminder}
          onChange={(e) => setNewReminder(e.target.value)}
          className="h-8 w-34 text-xs"
        />
        <Button
          type="submit"
          size="sm"
          className="h-8"
          disabled={!newText.trim() && !newTitle.trim()}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Note</span>
        </Button>
      </form>

      {sortedNotes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--br-border-strong)] bg-[var(--br-surface-alt)] px-4 py-7 text-center text-xs text-[var(--br-text-secondary)]">
          No notes yet. Jot a quick reminder above to pin a Post-it note to your workspace.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 pt-1 pb-2 px-0.5">
          {sortedNotes.map((note) => {
            const palette = POSTIT_PALETTE[normalizeNoteColor(note.color)];
            return (
              <div
                key={note.id}
                draggable
                onDragStart={() => setDraggedId(note.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOn(note.id)}
                style={{
                  backgroundColor: palette.bg,
                  borderColor: palette.border,
                  color: palette.text,
                  transform: `rotate(${note.rotation}deg)`,
                }}
                className={cn(
                  "postit-paper group relative rounded-sm border px-4 pt-5 pb-3.5 transition-all duration-200 cursor-grab active:cursor-grabbing",
                  "shadow-[0_6px_14px_rgba(32,43,60,0.09),0_2px_4px_rgba(32,43,60,0.05)] hover:rotate-0 hover:shadow-[0_10px_22px_rgba(32,43,60,0.13)]"
                )}
              >
                {/* Subtle translucent tape strip at top center */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-11 rounded-[2px] bg-white/55 border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                />

                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5" style={{ color: palette.muted }}>
                    <GripVertical className="h-3.5 w-3.5 opacity-60" />
                    {note.pinned && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider">
                        <Pin className="h-2.5 w-2.5 fill-current" />
                        Pinned
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 opacity-75 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      title="Change Post-it color"
                      aria-label="Cycle Post-it color"
                      onClick={() => {
                        const cur = normalizeNoteColor(note.color);
                        const nextColor =
                          COLOR_KEYS[(COLOR_KEYS.indexOf(cur) + 1) % COLOR_KEYS.length];
                        setNotes((prev) =>
                          prev.map((n) =>
                            n.id === note.id ? { ...n, color: nextColor } : n
                          )
                        );
                      }}
                      className="h-3.5 w-3.5 rounded-full border border-black/20 transition-transform hover:scale-110"
                      style={{ backgroundColor: palette.dot }}
                    />
                    <button
                      type="button"
                      title={note.pinned ? "Unpin note" : "Pin note"}
                      aria-label={note.pinned ? "Unpin note" : "Pin note"}
                      onClick={() =>
                        setNotes((prev) =>
                          prev.map((n) =>
                            n.id === note.id ? { ...n, pinned: !n.pinned } : n
                          )
                        )
                      }
                      className={cn(
                        "rounded p-1 transition-colors hover:bg-black/10",
                        note.pinned ? "opacity-100" : "opacity-65"
                      )}
                    >
                      <Pin className={cn("h-3.5 w-3.5", note.pinned && "fill-current")} />
                    </button>
                    <button
                      type="button"
                      title="Delete note"
                      aria-label="Delete note"
                      onClick={() =>
                        setNotes((prev) => prev.filter((n) => n.id !== note.id))
                      }
                      className="rounded p-1 opacity-65 transition-colors hover:bg-black/10 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  value={note.title || ""}
                  onChange={(e) =>
                    setNotes((prev) =>
                      prev.map((n) =>
                        n.id === note.id ? { ...n, title: e.target.value } : n
                      )
                    )
                  }
                  placeholder="Quick note"
                  aria-label="Note title"
                  className="w-full bg-transparent font-handwriting text-lg font-semibold leading-tight placeholder:opacity-45 focus:outline-none mb-1"
                />

                <textarea
                  value={note.text}
                  onChange={(e) =>
                    setNotes((prev) =>
                      prev.map((n) =>
                        n.id === note.id ? { ...n, text: e.target.value } : n
                      )
                    )
                  }
                  rows={2}
                  placeholder="Add details..."
                  aria-label="Sticky note content"
                  className="w-full resize-none bg-transparent text-xs sm:text-[13px] leading-relaxed placeholder:opacity-45 focus:outline-none"
                />

                {(note.reminderDate || note.createdAt) && (
                  <div
                    className="mt-2 pt-1.5 border-t border-black/[0.08] flex items-center justify-between text-[10px] font-medium tabular-nums"
                    style={{ color: palette.muted }}
                  >
                    <span>{note.createdAt || "Note"}</span>
                    {note.reminderDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{note.reminderDate}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
