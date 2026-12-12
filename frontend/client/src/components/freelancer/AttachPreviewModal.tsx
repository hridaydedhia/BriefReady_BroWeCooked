"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Film,
  Globe,
  Image as ImageIcon,
  ShieldAlert,
  UploadCloud,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUnifiedWorkspace } from "@/hooks/useClientStore";
import { useMidnightToast } from "@/components/ui/toast";
import { cn, validateLivePreviewUrl, validatePreviewFile } from "@/lib/utils";
import { validateWebsitePreviewUrl } from "@/lib/websitePreview";
import { Milestone, Project, ReviewMediaKind, ReviewScreenshot } from "@/types";

const MOCKUP_PRESETS = [
  {
    label: "Executive Web Dashboard (SVG Template)",
    url: "/mockups/treasury-preview-v2.svg",
  },
  {
    label: "Fintech Executive Dashboard (SVG)",
    url: "/mockups/fintech-dashboard-v2.svg",
  },
  {
    label: "Mobile Approval Queue (SVG)",
    url: "/mockups/mobile-portal-v3.svg",
  },
  {
    label: "Clinical Operations Preview (SVG)",
    url: "/mockups/clinical-preview-v1.svg",
  },
  {
    label: "Guided Onboarding Flow (SVG)",
    url: "/mockups/onboarding-flow-v1.svg",
  },
];

type SelectableMediaKind = "image" | "pdf" | "video" | "website";

interface AttachPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  initialMilestone?: Milestone | null;
  onAttached?: (created: ReviewScreenshot) => void;
}

export function AttachPreviewModal({
  open,
  onOpenChange,
  project,
  initialMilestone,
  onAttached,
}: AttachPreviewModalProps) {
  const { screenshots, attachPreviewToMilestone } = useUnifiedWorkspace();
  const { notify } = useMidnightToast();

  const defaultMilestoneId =
    initialMilestone?.id ||
    project.milestones.find((m) => m.status !== "Approved")?.id ||
    project.milestones[0]?.id ||
    "";

  const [milestoneId, setMilestoneId] = useState(defaultMilestoneId);
  const [mediaKind, setMediaKind] = useState<SelectableMediaKind>("image");
  const [title, setTitle] = useState("");
  const [version, setVersion] = useState("v2.5");
  const [viewport, setViewport] = useState("Desktop 1440×900");
  const [selectedPreset, setSelectedPreset] = useState(MOCKUP_PRESETS[0].url);
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState<string | null>(null);
  const [livePreviewUrl, setLivePreviewUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const msId =
      initialMilestone?.id ||
      project.milestones.find((m) => m.status !== "Approved")?.id ||
      project.milestones[0]?.id ||
      "";
    setMilestoneId(msId);
    const ms = project.milestones.find((m) => m.id === msId);
    const existingForMilestone = screenshots.filter((s) => s.milestoneId === msId);
    const nextPatch = existingForMilestone.length + 4;
    setMediaKind("image");
    setTitle(ms ? `${ms.title} — Review Build` : `${project.title} Preview`);
    setVersion(`v2.${nextPatch}`);
    setViewport("Desktop 1440×900");
    setUploadedDataUrl(null);
    setUploadedFileName(null);
    setUploadedMimeType(null);
    setLivePreviewUrl("");
    setErrorMessage(null);
  }, [open, initialMilestone, project, screenshots]);

  const handleKindChange = (nextKind: SelectableMediaKind) => {
    setMediaKind(nextKind);
    setErrorMessage(null);
    setUploadedDataUrl(null);
    setUploadedFileName(null);
    setUploadedMimeType(null);
    if (nextKind === "pdf") {
      setViewport("A4 PDF · 2 Pages");
    } else if (nextKind === "video") {
      setViewport("1920 × 1080 · 00:45 Walkthrough");
    } else if (nextKind === "website") {
      setViewport("Responsive Website · 1440 × 900");
    } else {
      setViewport("Desktop 1440×900");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);

    const check = validatePreviewFile(file);
    if (!check.valid) {
      setErrorMessage(check.error || "Unsupported preview file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedDataUrl(reader.result);
        setUploadedFileName(file.name);
        setUploadedMimeType(file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!milestoneId) {
      setErrorMessage("Please select a target milestone.");
      return;
    }

    const trimmedUrl = livePreviewUrl.trim();
    let normalizedWebsiteUrl: string | undefined;

    if (mediaKind === "website") {
      const websiteCheck = validateWebsitePreviewUrl(trimmedUrl);
      if (!websiteCheck.valid || !websiteCheck.normalizedUrl) {
        setErrorMessage(
          websiteCheck.reason || "Please enter a valid http:// or https:// website URL."
        );
        return;
      }
      normalizedWebsiteUrl = websiteCheck.normalizedUrl;
    } else if (trimmedUrl) {
      const urlCheck = validateLivePreviewUrl(trimmedUrl);
      if (!urlCheck.valid) {
        setErrorMessage(urlCheck.reason || "Invalid preview URL.");
        return;
      }
      normalizedWebsiteUrl = trimmedUrl;
    }

    const isUploadedImage = Boolean(
      uploadedDataUrl && uploadedMimeType?.startsWith("image/")
    );
    const resolvedKind: ReviewMediaKind =
      mediaKind === "image"
        ? isUploadedImage
          ? "image"
          : "screenshot"
        : mediaKind;

    // Website deliverables must never attach unrelated placeholder/mockup screenshots.
    const imageUrl =
      mediaKind === "website"
        ? ""
        : isUploadedImage && uploadedDataUrl
          ? uploadedDataUrl
          : selectedPreset;
    const mediaUrl =
      mediaKind !== "website" && uploadedDataUrl && !isUploadedImage
        ? uploadedDataUrl
        : undefined;

    const created = attachPreviewToMilestone({
      projectId: project.id,
      milestoneId,
      title: title.trim() || `${project.title} Preview`,
      version: version.trim() || "v2.5",
      imageUrl,
      mediaUrl,
      livePreviewUrl: normalizedWebsiteUrl,
      viewport: viewport.trim() || "Desktop 1440×900",
      kind: resolvedKind,
      pageCount: mediaKind === "pdf" ? 2 : undefined,
      pdfPages:
        mediaKind === "pdf" && !mediaUrl
          ? [
              {
                pageNumber: 1,
                title: `${title.trim() || "Deliverable Specification"} — Page 1`,
                subtitle: `${project.title} · ${version.trim() || "v2.5"}`,
                imageUrl: selectedPreset,
                sections: [
                  {
                    heading: "Deliverable Overview",
                    body: "Primary architecture and interaction layout submitted for client annotation.",
                  },
                  {
                    heading: "Acceptance Criteria Alignment",
                    body: "Verified against the confirmed project brief prior to milestone signoff.",
                  },
                ],
              },
              {
                pageNumber: 2,
                title: `${title.trim() || "Deliverable Specification"} — Page 2`,
                subtitle: "Edge Cases & Responsive States",
                imageUrl: "/mockups/onboarding-flow-v1.svg",
                sections: [
                  {
                    heading: "Empty & Error States",
                    body: "Includes fallback messaging, validation banners, and role access guards.",
                  },
                  {
                    heading: "Signoff Notes",
                    body: "Pin any page-specific feedback directly on this sheet.",
                  },
                ],
              },
            ]
          : undefined,
      durationSec: mediaKind === "video" ? 45 : undefined,
      videoChapters:
        mediaKind === "video" && !mediaUrl
          ? [
              {
                timestampSec: 0,
                label: "00:00 · Primary Flow Overview",
                imageUrl: selectedPreset,
                caption: "Opening walkthrough of the submitted milestone deliverable.",
              },
              {
                timestampSec: 20,
                label: "00:20 · Secondary States & Verification",
                imageUrl: "/mockups/mobile-portal-v3.svg",
                caption: "Demonstrating responsive transitions and client review states.",
              },
            ]
          : undefined,
    });

    notify({
      title: `Preview ${created.version} submitted for Client review`,
      description:
        "Milestone moved to In Review and synced to the Client's Visual Review workspace.",
      variant: "success",
    });

    onAttached?.(created);
    onOpenChange(false);
  };

  const acceptAttr =
    mediaKind === "pdf"
      ? "application/pdf"
      : mediaKind === "video"
        ? "video/mp4,video/webm"
        : "image/png,image/jpeg,image/webp,image/svg+xml";

  const uploadLabel =
    mediaKind === "pdf"
      ? "Upload PDF document"
      : mediaKind === "video"
        ? "Upload MP4 / WebM video"
        : "Or upload PNG / JPG / SVG";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UploadCloud className="h-5 w-5 text-[var(--br-accent)]" />
            <span>Submit Deliverable Preview</span>
          </DialogTitle>
          <DialogDescription>
            Attach an image, PDF specification, video walkthrough, or staging website URL for{" "}
            <strong>{project.title}</strong>. Submitting moves the milestone to{" "}
            <strong>In Review</strong> so the Client can annotate and approve it.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-[#D85C57]/35 bg-[#D85C57]/10 p-3 text-xs text-[#B83E39]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--br-text-secondary)]">
              Deliverable Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "image", label: "Image", icon: ImageIcon },
                  { id: "pdf", label: "PDF Spec", icon: FileText },
                  { id: "video", label: "Video", icon: Film },
                  { id: "website", label: "Website", icon: Globe },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleKindChange(id)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors",
                    mediaKind === id
                      ? "border-[var(--br-accent)] bg-[var(--br-accent-soft)] text-[var(--br-accent)]"
                      : "border-[var(--br-border)] bg-[var(--br-surface-alt)] text-[var(--br-text-secondary)] hover:text-[var(--br-text)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--br-text-secondary)]">
              Target Milestone
            </label>
            <Select value={milestoneId} onValueChange={setMilestoneId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a milestone..." />
              </SelectTrigger>
              <SelectContent>
                {project.milestones.map((ms) => (
                  <SelectItem key={ms.id} value={ms.id}>
                    {ms.phaseTitle}: {ms.title} ({ms.status})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-[var(--br-text-secondary)]">
                Preview Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Executive Cashflow & Dual-Signoff Queue"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--br-text-secondary)]">
                Version
              </label>
              <Input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v2.5"
                required
              />
            </div>
          </div>

          {mediaKind === "website" ? (
            <div className="rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5 text-xs text-[var(--br-text-secondary)] space-y-1.5">
              <p className="font-medium text-[var(--br-text)] flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                <span>Live Embedded Website Preview</span>
              </p>
              <p className="leading-relaxed">
                BriefReady loads the exact submitted HTTP/HTTPS URL in an embedded preview when
                the destination permits framing. If the website sets{" "}
                <span className="font-mono text-[11px]">X-Frame-Options</span> or{" "}
                <span className="font-mono text-[11px]">CSP frame-ancestors</span> restrictions,
                reviewers see an honest compatibility notice with a direct Open Website link —
                never placeholder content.
              </p>
            </div>
          ) : (
            <div className="space-y-2 rounded-lg border border-[var(--br-border)] bg-[var(--br-surface-alt)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-[var(--br-text)] flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                  <span>
                    {mediaKind === "pdf"
                      ? "PDF File Upload or Built-in Multi-Page Spec Preset"
                      : mediaKind === "video"
                        ? "Video File Upload or Interactive Walkthrough Preset"
                        : "Visual Artifact (Upload File or Built-in Mockup)"}
                  </span>
                </label>
              </div>

              <div className="space-y-2">
                <Select value={selectedPreset} onValueChange={setSelectedPreset}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MOCKUP_PRESETS.map((preset) => (
                      <SelectItem key={preset.url} value={preset.url}>
                        {preset.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[var(--br-border)] bg-[var(--br-surface)] px-3 py-1.5 text-xs text-[var(--br-text)] hover:border-[var(--br-accent)]/40">
                    <UploadCloud className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                    <span>
                      {uploadedFileName ? `Selected: ${uploadedFileName}` : uploadLabel}
                    </span>
                    <input
                      type="file"
                      accept={acceptAttr}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  {uploadedDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedDataUrl(null);
                        setUploadedFileName(null);
                        setUploadedMimeType(null);
                      }}
                      className="text-xs text-[var(--br-text-secondary)] hover:text-[var(--br-text)]"
                    >
                      Use preset instead
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--br-text-secondary)] flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-[var(--br-accent)]" />
                <span>
                  {mediaKind === "website"
                    ? "Website Staging URL (Required)"
                    : "Live Staging URL (Optional)"}
                </span>
              </label>
              <Input
                type="url"
                value={livePreviewUrl}
                onChange={(e) => setLivePreviewUrl(e.target.value)}
                placeholder="https://staging.example.com"
                required={mediaKind === "website"}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--br-text-secondary)]">
                Viewport / Format
              </label>
              <Input
                value={viewport}
                onChange={(e) => setViewport(e.target.value)}
                placeholder="Desktop 1440×900"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <UploadCloud className="h-4 w-4" />
              <span>Submit Preview &amp; Request Review</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
