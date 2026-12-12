"use client";

import React, { useState } from "react";
import { Check, Palette, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBriefReadyTheme } from "@/components/theme/ThemeProvider";
import { ThemeStudio } from "@/components/theme/ThemeStudio";

export function ThemeSelector() {
  const { themes, activeTheme, selectQuickTheme } = useBriefReadyTheme();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Palette className="h-3.5 w-3.5 text-[var(--br-accent)]" />
            <span className="hidden md:inline text-xs">{activeTheme.name}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72 p-3 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-semibold text-[var(--br-text)]">
              Workspace Theme
            </p>
            <button
              type="button"
              onClick={() => {
                setPopoverOpen(false);
                setStudioOpen(true);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--br-accent)] hover:underline"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Customize</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {themes.map((t) => {
              const active = t.id === activeTheme.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    selectQuickTheme(t.id);
                    setPopoverOpen(false);
                  }}
                  className="flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition-colors hover:bg-[var(--br-surface-alt)]"
                  style={{
                    borderColor: active
                      ? "var(--br-accent)"
                      : "var(--br-border)",
                    backgroundColor: active
                      ? "var(--br-accent-soft)"
                      : "transparent",
                  }}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-[var(--br-border)]"
                      style={{ background: t.swatchGradient }}
                    />
                    <span className="truncate font-medium text-[var(--br-text)]">
                      {t.name.split(" ")[0]}
                    </span>
                  </span>
                  {active && (
                    <Check className="h-3 w-3 shrink-0 text-[var(--br-accent)]" />
                  )}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => {
              setPopoverOpen(false);
              setStudioOpen(true);
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Open Theme Settings</span>
          </Button>
        </PopoverContent>
      </Popover>

      <Dialog open={studioOpen} onOpenChange={setStudioOpen}>
        <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Workspace Appearance</DialogTitle>
            <DialogDescription>
              Choose your slate workspace palette and primary blue accent. Saved per specialist account.
            </DialogDescription>
          </DialogHeader>
          <ThemeStudio onApplied={() => setStudioOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
