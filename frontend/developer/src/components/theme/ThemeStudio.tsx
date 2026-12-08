"use client";

import React, { useEffect, useState } from "react";
import { Check, Eye, Moon, Palette, RotateCcw, Sun } from "lucide-react";
import {
  ACCENT_PRESETS,
  BRIEFREADY_THEMES,
  getDefaultPreferencesForTheme,
  getThemeById,
  resolveThemeVariables,
  ThemeId,
  UserThemePreferences,
} from "@/lib/themes";
import { useBriefReadyTheme } from "@/components/theme/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useMidnightToast } from "@/components/ui/toast";

export function ThemeStudio({ onApplied }: { onApplied?: () => void }) {
  const {
    preferences,
    setThemePreferences,
    setPreviewPreferences,
    resetThemeToDefault,
  } = useBriefReadyTheme();
  const { notify } = useMidnightToast();

  const [draft, setDraft] = useState<UserThemePreferences>(preferences);
  const [liveCanvasPreview, setLiveCanvasPreview] = useState(false);

  useEffect(() => {
    setDraft(preferences);
  }, [preferences]);

  useEffect(() => {
    if (liveCanvasPreview) {
      setPreviewPreferences(draft);
    } else {
      setPreviewPreferences(null);
    }
    return () => setPreviewPreferences(null);
  }, [draft, liveCanvasPreview, setPreviewPreferences]);

  const draftTheme = getThemeById(draft.themeId);
  const previewVars = resolveThemeVariables(draft);

  const handleSelectThemeCard = (id: ThemeId) => {
    const def = getThemeById(id);
    setDraft({
      themeId: id,
      mode: def.defaultMode,
      accentOverride: null,
      glassTransparency: def.cardAlphaDefault,
      bgIntensity: 1,
      glowLevel: "subtle",
    });
  };

  const handleApply = () => {
    setThemePreferences(draft);
    setLiveCanvasPreview(false);
    notify({
      title: `Applied ${draftTheme.name}`,
      description: "Saved to your specialist preferences.",
      variant: "success",
    });
    onApplied?.();
  };

  const handleReset = () => {
    resetThemeToDefault();
    setDraft(getDefaultPreferencesForTheme(draft.themeId));
    setLiveCanvasPreview(false);
    notify({ title: "Reset to theme default", variant: "success" });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--br-text)] flex items-center gap-2">
              <Palette className="h-4 w-4 text-[var(--br-accent)]" />
              <span>Workspace Palettes</span>
            </h3>
            <p className="text-xs text-[var(--br-text-secondary)]">
              Stored independently per specialist account.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={liveCanvasPreview ? "default" : "outline"}
            onClick={() => setLiveCanvasPreview((v) => !v)}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{liveCanvasPreview ? "Previewing Live" : "Live Preview"}</span>
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BRIEFREADY_THEMES.map((theme) => {
            const selected = draft.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleSelectThemeCard(theme.id)}
                className={cn(
                  "group relative rounded-xl border p-3 text-left transition-all",
                  selected
                    ? "border-[var(--br-accent)] ring-2 ring-[var(--br-accent)]/25 bg-[var(--br-accent-soft)]"
                    : "border-[var(--br-border)] bg-[var(--br-surface)] hover:bg-[var(--br-surface-alt)]"
                )}
              >
                <div
                  className="mb-2.5 h-14 w-full rounded-lg border border-[var(--br-border)] relative overflow-hidden"
                  style={{ background: theme.swatchGradient }}
                >
                  {selected && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[var(--br-accent)] shadow">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-semibold text-[var(--br-text)]">
                    {theme.name}
                  </p>
                  <span className="text-[10px] uppercase text-[var(--br-muted)]">
                    {theme.defaultMode}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--br-text-secondary)]">
                  {theme.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-4 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--br-text-secondary)]">
            Appearance Controls
          </p>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[var(--br-text)]">
              Surface Mode
            </span>
            <div className="inline-flex rounded-lg border border-[var(--br-border)] bg-[var(--br-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setDraft((d) => ({ ...d, mode: "light" }))}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors",
                  draft.mode === "light"
                    ? "bg-[var(--br-accent)] text-white"
                    : "text-[var(--br-text-secondary)]"
                )}
              >
                <Sun className="h-3.5 w-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setDraft((d) => ({ ...d, mode: "dark" }))}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors",
                  draft.mode === "dark"
                    ? "bg-[var(--br-accent)] text-white"
                    : "text-[var(--br-text-secondary)]"
                )}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--br-text)]">Primary Blue Accent</span>
              <button
                type="button"
                onClick={() => setDraft((d) => ({ ...d, accentOverride: null }))}
                className="text-[11px] text-[var(--br-accent)] hover:underline"
              >
                Use preset ({draftTheme.primaryAccent})
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((hex) => {
                const active = (draft.accentOverride || draftTheme.primaryAccent) === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select accent ${hex}`}
                    onClick={() => setDraft((d) => ({ ...d, accentOverride: hex }))}
                    className={cn(
                      "h-6 w-6 rounded-full border-2 transition-transform",
                      active ? "scale-110 border-[var(--br-text)] shadow-sm" : "border-transparent opacity-85"
                    )}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
              <input
                type="color"
                aria-label="Custom accent color"
                value={draft.accentOverride || draftTheme.primaryAccent}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, accentOverride: e.target.value }))
                }
                className="h-6 w-8 cursor-pointer rounded border border-[var(--br-border)] bg-transparent"
              />
            </div>
          </div>
        </div>

        <div
          className="rounded-xl border p-4 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: previewVars["--br-bg"],
            borderColor: previewVars["--br-border"],
            color: previewVars["--br-text"],
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <Badge
              style={{
                borderColor: previewVars["--br-border"],
                backgroundColor: previewVars["--br-accent-soft"],
                color: previewVars["--br-accent"],
              }}
            >
              <span>Preview: {draftTheme.name}</span>
            </Badge>
            <span className="text-[11px]" style={{ color: previewVars["--br-muted"] }}>
              {draft.mode.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-[60px_1fr] gap-3">
            <div
              className="rounded-lg p-2 space-y-2"
              style={{ backgroundColor: previewVars["--br-sidebar"] }}
            >
              <div
                className="h-3.5 w-full rounded"
                style={{ backgroundColor: previewVars["--br-sidebar-active"] }}
              />
              <div className="h-2 w-3/4 rounded bg-white/25" />
              <div className="h-2 w-5/6 rounded bg-white/20" />
            </div>

            <div className="space-y-2">
              <div
                className="rounded-lg border p-3"
                style={{
                  backgroundColor: previewVars["--br-surface"],
                  borderColor: previewVars["--br-border"],
                }}
              >
                <p className="text-xs font-semibold">Specialist Workload</p>
                <div className="mt-2 flex items-end gap-1.5 h-8">
                  {[42, 68, 55, 84, 76, 94].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t"
                      style={{
                        height: `${h}%`,
                        background:
                          i % 2 === 0
                            ? previewVars["--br-chart-1"]
                            : previewVars["--br-chart-2"],
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button type="button" size="sm" variant="ghost" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Default</span>
            </Button>
            <Button type="button" size="sm" onClick={handleApply}>
              <Check className="h-3.5 w-3.5" />
              <span>Apply Theme</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
