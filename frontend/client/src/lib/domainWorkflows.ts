import type {
  DomainStepStatus,
  DomainWorkflowState,
  DomainWorkflowStep,
  KnownProjectDomainKey,
  ParticleBarItem,
  ProjectDomainKey,
} from "../types";

export type DomainIconKey =
  | "layout"
  | "server"
  | "database"
  | "rocket"
  | "cpu"
  | "book"
  | "pen"
  | "search"
  | "check"
  | "send"
  | "palette"
  | "sparkles"
  | "megaphone"
  | "chart"
  | "video"
  | "sliders";

export interface DomainMetadata {
  key: ProjectDomainKey;
  label: string;
  shortLabel: string;
  tagline: string;
  color: string;
  secondaryColor: string;
  iconKey: DomainIconKey;
  dependsOn: ProjectDomainKey[];
  defaultSteps: {
    title: string;
    description: string;
  }[];
}

export type ProjectDisciplineProfile =
  | "content_writing"
  | "marketing_seo"
  | "ui_ux_design"
  | "video_motion"
  | "data_ai"
  | "frontend_only"
  | "backend_only"
  | "fullstack";

export const DISCIPLINE_LABELS: Record<ProjectDisciplineProfile, string> = {
  content_writing: "Content Writing & Editorial",
  marketing_seo: "Marketing & Growth",
  ui_ux_design: "UI/UX & Brand Design",
  video_motion: "Video & Motion Production",
  data_ai: "Data & AI Pipeline",
  frontend_only: "Frontend & UI Engineering",
  backend_only: "Backend & Data Engineering",
  fullstack: "Full-Stack Web Application",
};

export const DOMAIN_COLOR_PALETTE: {
  color: string;
  secondaryColor: string;
  name: string;
}[] = [
  { color: "#8B9CFF", secondaryColor: "#C7D2FE", name: "Indigo" },
  { color: "#A78BFA", secondaryColor: "#DDD6FE", name: "Violet" },
  { color: "#34D399", secondaryColor: "#A7F3D0", name: "Emerald" },
  { color: "#FBBF24", secondaryColor: "#FDE68A", name: "Amber" },
  { color: "#38BDF8", secondaryColor: "#BAE6FD", name: "Sky" },
  { color: "#FB7185", secondaryColor: "#FECDD3", name: "Rose" },
];

export const DOMAIN_METADATA: Record<KnownProjectDomainKey, DomainMetadata> = {
  // ---------------- Full-Stack / Software ----------------
  frontend: {
    key: "frontend",
    label: "Frontend",
    shortLabel: "Frontend",
    tagline: "UI/UX components, responsive layouts, state & client interactions",
    color: "#8B9CFF",
    secondaryColor: "#C7D2FE",
    iconKey: "layout",
    dependsOn: ["backend"],
    defaultSteps: [
      {
        title: "Wireframes & Design Tokens",
        description: "Typography, surface tokens, layout shell & navigation flows",
      },
      {
        title: "Core UI Components",
        description: "Interactive views, forms, cards, tables & reusable primitives",
      },
      {
        title: "State & API Integration",
        description: "Bind live client state, mutations, optimistic updates & loading states",
      },
      {
        title: "Responsive & A11y QA",
        description: "Mobile/tablet breakpoints, keyboard navigation & contrast checks",
      },
      {
        title: "Client Visual Sign-off",
        description: "Preview review walkthrough and final UI polish approval",
      },
    ],
  },
  backend: {
    key: "backend",
    label: "Backend",
    shortLabel: "Backend",
    tagline: "REST/RPC endpoints, auth guards, server validation & business logic",
    color: "#A78BFA",
    secondaryColor: "#DDD6FE",
    iconKey: "server",
    dependsOn: ["database"],
    defaultSteps: [
      {
        title: "API Contract & Routes",
        description: "Define endpoint schemas, payload contracts & status handling",
      },
      {
        title: "Auth & Role Security",
        description: "JWT verification, RBAC guards, session checks & rate protection",
      },
      {
        title: "Core Business Services",
        description: "Domain workflows, server mutations, notifications & edge rules",
      },
      {
        title: "Validation & Error Handling",
        description: "Schema validation, retries, audit logging & edge-case guards",
      },
      {
        title: "API Integration Sign-off",
        description: "Contract verification with frontend & end-to-end smoke checks",
      },
    ],
  },
  database: {
    key: "database",
    label: "Database",
    shortLabel: "Database",
    tagline: "Schema modeling, migrations, RLS policies & query performance",
    color: "#34D399",
    secondaryColor: "#A7F3D0",
    iconKey: "database",
    dependsOn: [],
    defaultSteps: [
      {
        title: "ERD & Schema Design",
        description: "Tables, foreign keys, JSONB extensions & relationship integrity",
      },
      {
        title: "Migrations & Constraints",
        description: "Versioned SQL migrations, defaults & check constraints",
      },
      {
        title: "RLS Policies & Access Rules",
        description: "Row-level security isolation across client and freelancer roles",
      },
      {
        title: "Indexing & Seed Verification",
        description: "Query plan tuning, indexes & clean staging seed verification",
      },
    ],
  },
  devops: {
    key: "devops",
    label: "DevOps & QA",
    shortLabel: "DevOps & QA",
    tagline: "CI/CD pipelines, automated tests, staging preview & telemetry",
    color: "#FBBF24",
    secondaryColor: "#FDE68A",
    iconKey: "rocket",
    dependsOn: ["frontend", "backend"],
    defaultSteps: [
      {
        title: "Environment & Build Setup",
        description: "Env secrets, build scripts & linting/typecheck gates",
      },
      {
        title: "Automated Test Suite",
        description: "Unit tests, API contract checks & end-to-end user flows",
      },
      {
        title: "Staging Preview Deploy",
        description: "Preview deployment URL, smoke checks & performance budget",
      },
      {
        title: "Production Release & Alerts",
        description: "Health checks, error tracking & zero-downtime rollout",
      },
    ],
  },
  integrations: {
    key: "integrations",
    label: "AI & Integrations",
    shortLabel: "Integrations",
    tagline: "AI analysis pipelines, webhooks, third-party SDKs & real-time sync",
    color: "#38BDF8",
    secondaryColor: "#BAE6FD",
    iconKey: "cpu",
    dependsOn: ["backend"],
    defaultSteps: [
      {
        title: "Provider & SDK Wiring",
        description: "External API clients, webhook secrets & fallback configuration",
      },
      {
        title: "AI / Data Pipeline Logic",
        description: "Structured extraction, prompt tuning & deterministic fallbacks",
      },
      {
        title: "Webhook & Sync Reliability",
        description: "Idempotency, retries & real-time channel synchronization",
      },
      {
        title: "Live Telemetry Audit",
        description: "Latency monitoring, payload audit & quota safety checks",
      },
    ],
  },
  responsive_qa: {
    key: "responsive_qa",
    label: "Responsive & A11y QA",
    shortLabel: "UI QA",
    tagline: "Cross-browser testing, mobile responsiveness, accessibility & polish",
    color: "#34D399",
    secondaryColor: "#A7F3D0",
    iconKey: "check",
    dependsOn: ["frontend"],
    defaultSteps: [
      {
        title: "Breakpoint Sweep",
        description: "Desktop, tablet & mobile viewport layout verification",
      },
      {
        title: "Accessibility & Keyboard Audit",
        description: "WCAG contrast, focus rings, ARIA labels & screen reader flow",
      },
      {
        title: "Motion & Asset Optimization",
        description: "Smooth 60fps transitions, reduced-motion & image compression",
      },
      {
        title: "Visual Sign-off",
        description: "Side-by-side design comparison and client approval",
      },
    ],
  },

  // ---------------- Content Writing / Editorial ----------------
  research_brief: {
    key: "research_brief",
    label: "Research & Outline",
    shortLabel: "Research",
    tagline: "Audience persona alignment, topic research, structure & outline sign-off",
    color: "#8B9CFF",
    secondaryColor: "#C7D2FE",
    iconKey: "book",
    dependsOn: [],
    defaultSteps: [
      {
        title: "Audience & Tone Alignment",
        description: "Confirm target reader persona, brand voice & messaging goals",
      },
      {
        title: "Source & Competitor Research",
        description: "Gather credible citations, data points & content angle",
      },
      {
        title: "Detailed Section Outline",
        description: "Map H1/H2/H3 structure, key takeaways & CTA placement",
      },
      {
        title: "Outline Approval",
        description: "Client sign-off on topic angle and section flow before drafting",
      },
    ],
  },
  drafting: {
    key: "drafting",
    label: "Drafting & Copy",
    shortLabel: "Drafting",
    tagline: "Long-form writing, persuasive copywriting, narrative flow & voice",
    color: "#A78BFA",
    secondaryColor: "#DDD6FE",
    iconKey: "pen",
    dependsOn: ["research_brief"],
    defaultSteps: [
      {
        title: "Hook & Opening Draft",
        description: "Craft compelling headline options, lead paragraph & thesis",
      },
      {
        title: "Core Body Writing",
        description: "Write main sections with clarity, examples & brand voice",
      },
      {
        title: "CTAs & Microcopy",
        description: "Refine transitions, callouts, summaries & conversion copy",
      },
      {
        title: "First Draft Submission",
        description: "Deliver complete v1 draft for client review and notes",
      },
    ],
  },
  seo_formatting: {
    key: "seo_formatting",
    label: "SEO & Formatting",
    shortLabel: "SEO",
    tagline: "Search keywords, meta tags, readability structure & scannable formatting",
    color: "#38BDF8",
    secondaryColor: "#BAE6FD",
    iconKey: "search",
    dependsOn: ["drafting"],
    defaultSteps: [
      {
        title: "Keyword & Intent Placement",
        description: "Natural integration of primary and secondary search terms",
      },
      {
        title: "Meta Title & Description",
        description: "Craft SERP-optimized title tags, meta descriptions & slug",
      },
      {
        title: "Readability & Link Structure",
        description: "Heading hierarchy, internal/external links & scannable bullets",
      },
      {
        title: "SEO Checklist Verification",
        description: "Verify target score, alt text placeholders & schema notes",
      },
    ],
  },
  editorial_qa: {
    key: "editorial_qa",
    label: "Editorial Review",
    shortLabel: "Editorial QA",
    tagline: "Fact-checking, grammar, originality check & revision pass",
    color: "#34D399",
    secondaryColor: "#A7F3D0",
    iconKey: "check",
    dependsOn: ["drafting"],
    defaultSteps: [
      {
        title: "Fact & Citation Verification",
        description: "Verify statistics, quotes, claims & outbound source links",
      },
      {
        title: "Copyedit & Tone Polish",
        description: "Grammar, conciseness, active voice & style guide consistency",
      },
      {
        title: "Originality & Plagiarism Check",
        description: "Confirm 100% original prose and compliance clearance",
      },
      {
        title: "Revision Integration",
        description: "Apply client feedback notes into clean final manuscript",
      },
    ],
  },
  publishing: {
    key: "publishing",
    label: "Final Delivery",
    shortLabel: "Delivery",
    tagline: "CMS-ready formatting, Doc/Markdown export & final publishing handoff",
    color: "#FBBF24",
    secondaryColor: "#FDE68A",
    iconKey: "send",
    dependsOn: ["editorial_qa"],
    defaultSteps: [
      {
        title: "CMS / Document Formatting",
        description: "Prepare Notion, Google Docs, Markdown or CMS-ready package",
      },
      {
        title: "Visual & Callout Pairing",
        description: "Attach image briefs, pull quotes & social snippets",
      },
      {
        title: "Client Final Sign-off",
        description: "Approve finished copy package for publication",
      },
    ],
  },

  // ---------------- UI/UX & Brand Design ----------------
  discovery_ux: {
    key: "discovery_ux",
    label: "UX Research & Flows",
    shortLabel: "UX Flows",
    tagline: "Information architecture, user journeys & low-fidelity wireframes",
    color: "#8B9CFF",
    secondaryColor: "#C7D2FE",
    iconKey: "book",
    dependsOn: [],
    defaultSteps: [
      {
        title: "User Journey Mapping",
        description: "Define entry points, core user tasks & edge-case states",
      },
      {
        title: "Information Architecture",
        description: "Navigation hierarchy, screen inventory & content grouping",
      },
      {
        title: "Low-Fi Wireframes",
        description: "Layout skeleton for desktop & mobile key screens",
      },
      {
        title: "UX Flow Sign-off",
        description: "Client review of navigation and screen structure",
      },
    ],
  },
  visual_design: {
    key: "visual_design",
    label: "Visual Design & UI",
    shortLabel: "Visual UI",
    tagline: "Design tokens, typography, color system & high-fidelity UI screens",
    color: "#A78BFA",
    secondaryColor: "#DDD6FE",
    iconKey: "palette",
    dependsOn: ["discovery_ux"],
    defaultSteps: [
      {
        title: "Moodboard & Style Tokens",
        description: "Color palette, typography scale, spacing & elevation tokens",
      },
      {
        title: "Component Library",
        description: "Buttons, inputs, cards, badges & state variants in Figma",
      },
      {
        title: "High-Fidelity Screens",
        description: "Complete visual mockups across primary user workflows",
      },
      {
        title: "Visual Craft Review",
        description: "Client visual annotation pass and aesthetic polish",
      },
    ],
  },
  prototyping: {
    key: "prototyping",
    label: "Interactive Prototype",
    shortLabel: "Prototype",
    tagline: "Clickable flows, transitions, hover/empty states & usability check",
    color: "#38BDF8",
    secondaryColor: "#BAE6FD",
    iconKey: "sparkles",
    dependsOn: ["visual_design"],
    defaultSteps: [
      {
        title: "Flow Wiring",
        description: "Connect screen transitions, modals, drawers & form states",
      },
      {
        title: "Micro-Interaction Specs",
        description: "Document timing, hover feedback & responsive behaviors",
      },
      {
        title: "Walkthrough & Usability Pass",
        description: "Interactive demo session and client annotation resolution",
      },
    ],
  },
  design_handoff: {
    key: "design_handoff",
    label: "Design QA & Handoff",
    shortLabel: "Handoff",
    tagline: "Responsive frames, asset exports, dev specs & final sign-off",
    color: "#34D399",
    secondaryColor: "#A7F3D0",
    iconKey: "check",
    dependsOn: ["prototyping"],
    defaultSteps: [
      {
        title: "Responsive Frame Check",
        description: "Verify mobile, tablet & desktop frame alignment",
      },
      {
        title: "SVG / Icon & Token Export",
        description: "Organize clean layers, exportable assets & style tokens",
      },
      {
        title: "Final Client Approval",
        description: "Sign off design system and Figma handoff package",
      },
    ],
  },

  // ---------------- Marketing & Growth ----------------
  strategy_audit: {
    key: "strategy_audit",
    label: "Strategy & Audit",
    shortLabel: "Strategy",
    tagline: "Channel audit, ICP positioning, funnel goals & campaign roadmap",
    color: "#8B9CFF",
    secondaryColor: "#C7D2FE",
    iconKey: "book",
    dependsOn: [],
    defaultSteps: [
      {
        title: "Channel & Funnel Audit",
        description: "Benchmark baseline traffic, conversion rates & gaps",
      },
      {
        title: "Audience & Positioning",
        description: "Define target segments, hooks & campaign KPIs",
      },
      {
        title: "Roadmap Approval",
        description: "Client sign-off on channel mix and launch schedule",
      },
    ],
  },
  creative_assets: {
    key: "creative_assets",
    label: "Content & Creative",
    shortLabel: "Creative",
    tagline: "Ad copy, landing page messaging, email sequences & visual assets",
    color: "#A78BFA",
    secondaryColor: "#DDD6FE",
    iconKey: "megaphone",
    dependsOn: ["strategy_audit"],
    defaultSteps: [
      {
        title: "Messaging & Ad Variants",
        description: "Draft headlines, hooks, CTAs & A/B copy variations",
      },
      {
        title: "Creative Visuals & Formats",
        description: "Prepare channel-sized banners, carousels or email templates",
      },
      {
        title: "Brand & Compliance Review",
        description: "Client approval of campaign messaging and creative assets",
      },
    ],
  },
  campaign_setup: {
    key: "campaign_setup",
    label: "Campaign & Tracking",
    shortLabel: "Campaigns",
    tagline: "UTM taxonomy, attribution pixels, CRM triggers & launch QA",
    color: "#38BDF8",
    secondaryColor: "#BAE6FD",
    iconKey: "sliders",
    dependsOn: ["creative_assets"],
    defaultSteps: [
      {
        title: "Pixel & UTM Configuration",
        description: "Configure conversion events, UTMs & attribution links",
      },
      {
        title: "Audience & Budget Setup",
        description: "Segment targeting, schedules & spend guardrails",
      },
      {
        title: "Pre-Launch QA",
        description: "Test landing links, forms & tracking events end-to-end",
      },
    ],
  },
  analytics_opt: {
    key: "analytics_opt",
    label: "Analytics & Optimization",
    shortLabel: "Analytics",
    tagline: "Performance tracking, A/B test readouts & conversion tuning",
    color: "#34D399",
    secondaryColor: "#A7F3D0",
    iconKey: "chart",
    dependsOn: ["campaign_setup"],
    defaultSteps: [
      {
        title: "Baseline Telemetry Check",
        description: "Verify live impressions, clicks & attribution accuracy",
      },
      {
        title: "A/B Iteration Report",
        description: "Compare winning variants and refine underperforming steps",
      },
      {
        title: "Growth Summary Sign-off",
        description: "Deliver performance report and next-cycle recommendations",
      },
    ],
  },

  // ---------------- Video & Motion ----------------
  scripting: {
    key: "scripting",
    label: "Script & Storyboard",
    shortLabel: "Script",
    tagline: "Creative brief, narration script, shot list & visual storyboard",
    color: "#8B9CFF",
    secondaryColor: "#C7D2FE",
    iconKey: "book",
    dependsOn: [],
    defaultSteps: [
      {
        title: "Concept & Hook Treatment",
        description: "Align pacing, narrative arc & target duration",
      },
      {
        title: "Voiceover / Screen Script",
        description: "Write scene-by-scene script and on-screen callouts",
      },
      {
        title: "Storyboard Approval",
        description: "Client sign-off on script and visual frames",
      },
    ],
  },
  production_edit: {
    key: "production_edit",
    label: "Editing & Motion",
    shortLabel: "Editing",
    tagline: "Assembly cut, motion graphics, UI animations & pacing polish",
    color: "#A78BFA",
    secondaryColor: "#DDD6FE",
    iconKey: "video",
    dependsOn: ["scripting"],
    defaultSteps: [
      {
        title: "Rough Assembly Cut",
        description: "Sequence footage, screen captures & narration timing",
      },
      {
        title: "Motion Graphics & Titles",
        description: "Animate callouts, kinetic type & brand transitions",
      },
      {
        title: "Cut Review",
        description: "Timecoded client review and pacing adjustments",
      },
    ],
  },
  sound_color: {
    key: "sound_color",
    label: "Color & Sound",
    shortLabel: "Sound & Color",
    tagline: "Audio mastering, SFX, music bed, captions & color grading",
    color: "#38BDF8",
    secondaryColor: "#BAE6FD",
    iconKey: "sliders",
    dependsOn: ["production_edit"],
    defaultSteps: [
      {
        title: "Audio Mix & Music Bed",
        description: "Balance voiceover levels, SFX & licensed soundtrack",
      },
      {
        title: "Color Grade & Subtitles",
        description: "Brand color balance and accurate burned/SRT captions",
      },
      {
        title: "Polish Sign-off",
        description: "Final audiovisual check before mastering",
      },
    ],
  },
  export_delivery: {
    key: "export_delivery",
    label: "Mastering & Delivery",
    shortLabel: "Delivery",
    tagline: "4K/1080p renders, social aspect ratios, thumbnails & project files",
    color: "#34D399",
    secondaryColor: "#A7F3D0",
    iconKey: "send",
    dependsOn: ["sound_color"],
    defaultSteps: [
      {
        title: "Multi-Format Exports",
        description: "Render 16:9, 9:16 & 1:1 deliverables with thumbnails",
      },
      {
        title: "Final Client Approval",
        description: "Deliver master files and archive project assets",
      },
    ],
  },

  // ---------------- Data & AI ----------------
  data_prep: {
    key: "data_prep",
    label: "Data Prep & Sources",
    shortLabel: "Data Prep",
    tagline: "Data ingestion, cleaning, chunking, schema & benchmark dataset",
    color: "#34D399",
    secondaryColor: "#A7F3D0",
    iconKey: "database",
    dependsOn: [],
    defaultSteps: [
      {
        title: "Source & Schema Audit",
        description: "Inspect source formats, PII rules & freshness cadence",
      },
      {
        title: "Cleaning & Chunking Pipeline",
        description: "Normalize records, embeddings & metadata filters",
      },
      {
        title: "Golden Eval Dataset",
        description: "Curate ground-truth test cases for accuracy verification",
      },
    ],
  },
  evaluation_qa: {
    key: "evaluation_qa",
    label: "Accuracy & Eval QA",
    shortLabel: "Eval QA",
    tagline: "Precision/recall checks, hallucination guards, latency & edge cases",
    color: "#FBBF24",
    secondaryColor: "#FDE68A",
    iconKey: "check",
    dependsOn: ["integrations"],
    defaultSteps: [
      {
        title: "Automated Eval Run",
        description: "Run benchmark prompts against golden dataset",
      },
      {
        title: "Safety & Guardrail Audit",
        description: "Verify fallback behavior, citation grounding & latency",
      },
      {
        title: "Accuracy Sign-off",
        description: "Review quality metrics with client before rollout",
      },
    ],
  },
  deployment_ops: {
    key: "deployment_ops",
    label: "Deployment & Monitoring",
    shortLabel: "Deployment",
    tagline: "API endpoint rollout, cost/rate caps, tracing & live alerts",
    color: "#A78BFA",
    secondaryColor: "#DDD6FE",
    iconKey: "rocket",
    dependsOn: ["evaluation_qa"],
    defaultSteps: [
      {
        title: "Hosted Pipeline Rollout",
        description: "Deploy worker/API with secrets & rate limits",
      },
      {
        title: "Tracing & Cost Alerts",
        description: "Monitor latency, token usage & error dashboards",
      },
    ],
  },
};

export function isKnownDomainKey(key: string): key is KnownProjectDomainKey {
  return key in DOMAIN_METADATA;
}

export function getSectionDisplayMeta(
  key: ProjectDomainKey,
  state?: DomainWorkflowState
): DomainMetadata {
  const preset = isKnownDomainKey(key) ? DOMAIN_METADATA[key] : undefined;
  const label = state?.label?.trim() || preset?.label || key;
  const color = state?.color || preset?.color || "#8B9CFF";
  const matchedPalette = DOMAIN_COLOR_PALETTE.find(
    (p) => p.color.toLowerCase() === color.toLowerCase()
  );
  const secondaryColor =
    matchedPalette?.secondaryColor || preset?.secondaryColor || "#C7D2FE";

  return {
    key,
    label,
    shortLabel:
      state?.label?.trim() && state.label.trim() !== preset?.label
        ? state.label.trim().slice(0, 18)
        : preset?.shortLabel || label.slice(0, 18),
    tagline:
      state?.tagline?.trim() ||
      preset?.tagline ||
      "Custom project workflow section and milestone tracking",
    color,
    secondaryColor,
    iconKey:
      (state?.iconKey as DomainIconKey | undefined) ||
      preset?.iconKey ||
      "sliders",
    dependsOn: preset?.dependsOn || [],
    defaultSteps: preset?.defaultSteps || [
      {
        title: "Scope & Kickoff",
        description: "Confirm requirements and section deliverables",
      },
      {
        title: "Core Execution",
        description: "Implement primary section tasks and deliverables",
      },
      {
        title: "Review & QA",
        description: "Verify quality checks and prepare for client review",
      },
      {
        title: "Client Sign-off",
        description: "Final client feedback and completion approval",
      },
    ],
  };
}

export interface ProjectDomainInputShape {
  id: string;
  title?: string;
  category?: string;
  status?: string;
  progress?: number;
  freelancerProgress?: number;
  originalBriefText?: string;
  originalClientRequest?: string;
  expectedDeliverables?: string[];
  deliverablesChecklist?: (string | { title?: string; description?: string })[];
  technicalConstraints?: string[];
  domainSectionOrder?: ProjectDomainKey[];
  domainWorkflows?: Record<string, DomainWorkflowState>;
  milestones?: { status: string; progress?: number; title?: string }[];
}

function buildProjectCorpus(project: ProjectDomainInputShape): string {
  return [
    project.category || "",
    project.title || "",
    project.originalBriefText || "",
    project.originalClientRequest || "",
    ...(project.expectedDeliverables || []),
    ...(project.deliverablesChecklist || []).map((d) =>
      typeof d === "string" ? d : `${d.title || ""} ${d.description || ""}`
    ),
    ...(project.technicalConstraints || []),
  ]
    .join(" ")
    .toLowerCase();
}

function countPatternHits(text: string, terms: string[]): number {
  let hits = 0;
  for (const term of terms) {
    if (term.includes(" ") || term.includes("-") || term.includes("/")) {
      if (text.includes(term)) hits += 2;
    } else {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`\\b${escaped}\\b`, "i").test(text)) hits += 1;
    }
  }
  return hits;
}

export function detectProjectDiscipline(
  project: ProjectDomainInputShape
): ProjectDisciplineProfile {
  const categoryLower = (project.category || "").toLowerCase();
  const titleLower = (project.title || "").toLowerCase();
  const corpus = buildProjectCorpus(project);

  // Explicit non-engineering category / title fast-paths first
  if (
    /content writing|copywriting|blog|article|editorial|technical writing|ghostwriting|documentation|scriptwriting/.test(
      `${categoryLower} ${titleLower}`
    )
  ) {
    return "content_writing";
  }
  if (
    /marketing|seo|growth|social media|ad campaign|email marketing|brand strategy/.test(
      `${categoryLower} ${titleLower}`
    )
  ) {
    return "marketing_seo";
  }
  if (
    /video|motion|animation|podcast|audio|editing|reel/.test(
      `${categoryLower} ${titleLower}`
    )
  ) {
    return "video_motion";
  }

  // Explicit Web Application / Full-Stack / SaaS / Mobile / Portal fast-path
  if (
    /web application|web app|full.?stack|saas|fintech portal|enterprise portal|mobile app/.test(
      categoryLower
    )
  ) {
    return "fullstack";
  }

  const writingScore = countPatternHits(corpus, [
    "content writing",
    "copywriting",
    "blog post",
    "blog posts",
    "articles",
    "whitepaper",
    "case study",
    "newsletter",
    "ghostwrite",
    "proofread",
    "editorial",
    "word count",
    "tone of voice",
    "storytelling",
    "documentation",
    "press release",
    "product descriptions",
  ]);

  const marketingScore = countPatternHits(corpus, [
    "marketing",
    "seo",
    "campaign",
    "ad copy",
    "conversion rate",
    "google ads",
    "meta ads",
    "social media",
    "lead generation",
    "funnel",
    "email sequence",
    "utm",
  ]);

  const videoScore = countPatternHits(corpus, [
    "video editing",
    "motion graphics",
    "storyboard",
    "voiceover",
    "after effects",
    "premiere",
    "youtube",
    "reels",
    "color grading",
    "subtitles",
    "explainer video",
  ]);

  const designScore = countPatternHits(corpus, [
    "figma",
    "wireframe",
    "ui/ux",
    "ux research",
    "brand identity",
    "logo",
    "prototype",
    "typography",
    "style guide",
    "design system",
    "mockup",
    "visual design",
  ]);

  const frontendCodeScore = countPatternHits(corpus, [
    "react",
    "next.js",
    "nextjs",
    "vue",
    "svelte",
    "tailwind",
    "html",
    "css",
    "typescript",
    "frontend",
    "front-end",
    "flutter",
    "react native",
    "ios",
    "android",
    "web app",
    "web application",
    "portal",
    "saas",
    "dashboard",
  ]);

  const backendScore = countPatternHits(corpus, [
    "backend",
    "back-end",
    "api",
    "fastapi",
    "express",
    "node.js",
    "postgres",
    "postgresql",
    "supabase",
    "database",
    "sql",
    "authentication",
    "rbac",
    "sso",
    "saml",
    "webhook",
    "microservice",
    "server",
  ]);

  const aiScore = countPatternHits(corpus, [
    "llm",
    "openai",
    "gemini",
    "rag",
    "vector",
    "embedding",
    "machine learning",
    "ai workflow",
    "ai agent",
    "chatbot",
    "automation",
  ]);

  const maxNonCode = Math.max(writingScore, marketingScore, videoScore);
  const codeTotal = frontendCodeScore + backendScore;

  if (writingScore >= 2 && writingScore >= codeTotal && writingScore >= designScore) {
    return "content_writing";
  }
  if (videoScore >= 2 && videoScore >= codeTotal) {
    return "video_motion";
  }
  if (marketingScore >= 2 && marketingScore >= codeTotal) {
    return "marketing_seo";
  }
  if (
    designScore >= 2 &&
    frontendCodeScore <= 1 &&
    backendScore === 0 &&
    !/engineering|portal|saas|app/.test(categoryLower)
  ) {
    return "ui_ux_design";
  }
  if (
    /design system|ui engineering/.test(categoryLower) &&
    backendScore === 0
  ) {
    return "frontend_only";
  }
  if (
    aiScore >= 3 &&
    frontendCodeScore === 0 &&
    !/web|portal|saas|app/.test(categoryLower)
  ) {
    return "data_ai";
  }
  if (backendScore >= 2 && frontendCodeScore === 0 && !/web|portal|saas|ui/.test(categoryLower)) {
    return "backend_only";
  }
  if (
    frontendCodeScore >= 2 &&
    backendScore === 0 &&
    !/full.?stack|saas|portal|web app|web application/.test(corpus)
  ) {
    return "frontend_only";
  }
  if (maxNonCode > 0 && codeTotal === 0) {
    if (writingScore >= marketingScore && writingScore >= videoScore) {
      return "content_writing";
    }
    if (marketingScore >= videoScore) return "marketing_seo";
    return "video_motion";
  }

  return "fullstack";
}

const PROFILE_DOMAIN_LISTS: Record<ProjectDisciplineProfile, KnownProjectDomainKey[]> = {
  content_writing: [
    "research_brief",
    "drafting",
    "seo_formatting",
    "editorial_qa",
    "publishing",
  ],
  marketing_seo: [
    "strategy_audit",
    "creative_assets",
    "campaign_setup",
    "analytics_opt",
  ],
  ui_ux_design: [
    "discovery_ux",
    "visual_design",
    "prototyping",
    "design_handoff",
  ],
  video_motion: [
    "scripting",
    "production_edit",
    "sound_color",
    "export_delivery",
  ],
  data_ai: [
    "data_prep",
    "integrations",
    "evaluation_qa",
    "deployment_ops",
  ],
  frontend_only: [
    "visual_design",
    "frontend",
    "responsive_qa",
  ],
  backend_only: [
    "database",
    "backend",
    "devops",
  ],
  fullstack: [
    "frontend",
    "backend",
    "database",
    "devops",
    "integrations",
  ],
};

/**
 * Resolves and sorts the workflow sections relevant to the given project.
 * Respects explicit freelancer edits (`project.domainSectionOrder`) when present.
 * For Web Application / Full-Stack projects, includes Frontend, Backend, Database,
 * DevOps & QA, and AI & Integrations by default.
 */
export function resolveProjectDomainKeys(
  project: ProjectDomainInputShape
): ProjectDomainKey[] {
  // If freelancer explicitly customized sections for this project, honor exact list & order
  if (
    Array.isArray(project.domainSectionOrder) &&
    project.domainSectionOrder.length > 0
  ) {
    return Array.from(new Set(project.domainSectionOrder));
  }

  const profile = detectProjectDiscipline(project);
  let keys: ProjectDomainKey[] = [...PROFILE_DOMAIN_LISTS[profile]];
  const corpus = buildProjectCorpus(project);

  // For content writing, omit SEO tab if purely internal/technical/academic docs without SEO/marketing/blog cues
  if (profile === "content_writing") {
    const isDocsOrWhitepaper =
      /api docs|documentation|user manual|whitepaper|sop|policy|academic/.test(corpus) &&
      !/seo|blog|keyword|serp|ranking|article/.test(corpus);
    if (isDocsOrWhitepaper) {
      keys = keys.filter((k) => k !== "seo_formatting");
    }
  }

  // Preserve any stored custom or extra domain that already exists on the project
  if (project.domainWorkflows) {
    for (const [k, state] of Object.entries(project.domainWorkflows)) {
      if (
        state &&
        !keys.includes(k) &&
        ((state.reviews && state.reviews.length > 0) ||
          (state.feedbacks && state.feedbacks.length > 0) ||
          !isKnownDomainKey(k))
      ) {
        keys.push(k);
      }
    }
  }

  return keys;
}

function estimateBaseProgress(project: ProjectDomainInputShape): number {
  const statusLower = String(project.status || "").toLowerCase();
  if (statusLower === "completed") return 100;
  if (typeof project.freelancerProgress === "number" && project.freelancerProgress > 0) {
    return Math.max(0, Math.min(100, Math.round(project.freelancerProgress)));
  }
  if (typeof project.progress === "number" && project.progress > 0) {
    return Math.max(0, Math.min(100, Math.round(project.progress)));
  }
  const milestones = project.milestones || [];
  if (milestones.length > 0) {
    const sum = milestones.reduce(
      (acc, m) =>
        acc + (m.status.toLowerCase() === "approved" ? 100 : m.progress || 0),
      0
    );
    return Math.round(sum / milestones.length);
  }
  if (statusLower === "awaiting_approval" || statusLower === "awaiting client approval") {
    return 82;
  }
  if (statusLower === "in_progress" || statusLower === "active") {
    return 45;
  }
  return 18;
}

export function buildSeededStepsForSection(
  domain: ProjectDomainKey,
  targetPct: number,
  customStepTitles?: string[]
): DomainWorkflowStep[] {
  const meta = getSectionDisplayMeta(domain);
  const stepTemplates =
    customStepTitles && customStepTitles.length > 0
      ? customStepTitles.map((title) => ({
          title: title.trim(),
          description: `Complete ${title.trim()} deliverables for ${meta.label}`,
        }))
      : meta.defaultSteps;

  const count = Math.max(1, stepTemplates.length);
  const stepSpan = 100 / count;

  return stepTemplates.map((s, idx) => {
    const stepStart = idx * stepSpan;
    const stepEnd = (idx + 1) * stepSpan;
    let status: DomainStepStatus = "pending";
    let progress = 0;

    if (targetPct >= stepEnd - 2) {
      status = "completed";
      progress = 100;
    } else if (targetPct > stepStart) {
      const ratio = (targetPct - stepStart) / stepSpan;
      progress = Math.max(15, Math.min(95, Math.round(ratio * 100)));
      status = progress >= 80 ? "in_review" : "active";
    } else if (idx === 0 && targetPct > 0) {
      status = "active";
      progress = 20;
    }

    return {
      id: `${domain}-step-${idx + 1}`,
      stepNumber: idx + 1,
      title: s.title,
      description: s.description,
      status,
      progress,
    };
  });
}

function getStageOffset(index: number, total: number): number {
  if (total <= 1) return 0;
  const normalized = index / (total - 1);
  return Math.round(12 - normalized * 22);
}

export function getEffectiveDomainWorkflows(
  project: ProjectDomainInputShape
): Record<string, DomainWorkflowState> {
  const activeKeys = resolveProjectDomainKeys(project);
  const basePct = estimateBaseProgress(project);
  const stored = project.domainWorkflows || {};
  const result: Record<string, DomainWorkflowState> = {};

  activeKeys.forEach((key, idx) => {
    const existing = stored[key];
    const meta = getSectionDisplayMeta(key, existing);
    if (existing && Array.isArray(existing.steps) && existing.steps.length > 0) {
      result[key] = {
        ...existing,
        key,
        label: existing.label || meta.label,
        tagline: existing.tagline || meta.tagline,
        color: existing.color || meta.color,
        iconKey: existing.iconKey || meta.iconKey,
        reviews: Array.isArray(existing.reviews) ? existing.reviews : [],
        feedbacks: Array.isArray(existing.feedbacks) ? existing.feedbacks : [],
      };
    } else {
      const offset = getStageOffset(idx, activeKeys.length);
      const seededPct =
        basePct >= 100
          ? 100
          : basePct <= 0
            ? 0
            : Math.max(10, Math.min(96, basePct + offset));
      result[key] = {
        key,
        label: meta.label,
        tagline: meta.tagline,
        color: meta.color,
        iconKey: meta.iconKey,
        steps: buildSeededStepsForSection(key, seededPct),
        reviews: existing?.reviews || [],
        feedbacks: existing?.feedbacks || [],
        updatedAt: existing?.updatedAt || new Date().toISOString(),
      };
    }
  });

  return result;
}

export interface ComputedDomainMetrics {
  progress: number;
  status: "completed" | "in_progress" | "in_review" | "not_started";
  reachedStep: DomainWorkflowStep;
  completedSteps: number;
  totalSteps: number;
  reviewCount: number;
  feedbackCount: number;
  changesRequestedCount: number;
}

export function computeDomainMetrics(
  state: DomainWorkflowState
): ComputedDomainMetrics {
  const steps = state.steps || [];
  const totalSteps = Math.max(1, steps.length);
  const completedSteps = steps.filter((s) => s.status === "completed").length;
  const progress = Math.round(
    steps.reduce(
      (sum, s) => sum + (s.status === "completed" ? 100 : s.progress || 0),
      0
    ) / totalSteps
  );

  const activeStep =
    steps.find((s) => s.status === "blocked") ||
    steps.find((s) => s.status === "in_review") ||
    steps.find((s) => s.status === "active");
  const lastCompleted = [...steps]
    .reverse()
    .find((s) => s.status === "completed");
  const reachedStep = activeStep || lastCompleted || steps[0];

  let status: ComputedDomainMetrics["status"] = "not_started";
  if (completedSteps === steps.length && steps.length > 0) {
    status = "completed";
  } else if (steps.some((s) => s.status === "in_review")) {
    status = "in_review";
  } else if (
    steps.some((s) => s.status === "active" || s.status === "blocked") ||
    completedSteps > 0
  ) {
    status = "in_progress";
  }

  const changesRequestedCount = (state.feedbacks || []).filter(
    (f) => f.decision === "Changes Requested"
  ).length;

  return {
    progress,
    status,
    reachedStep,
    completedSteps,
    totalSteps,
    reviewCount: (state.reviews || []).length,
    feedbackCount: (state.feedbacks || []).length,
    changesRequestedCount,
  };
}

export function buildParticleChartItemsFromProject(
  project: ProjectDomainInputShape
): ParticleBarItem[] {
  const keys = resolveProjectDomainKeys(project);
  const workflows = getEffectiveDomainWorkflows(project);
  return keys.map((key) => {
    const state = workflows[key];
    const meta = getSectionDisplayMeta(key, state);
    const metrics = computeDomainMetrics(state);
    return {
      key,
      label: meta.shortLabel,
      value: metrics.progress,
      status: metrics.status,
      color: meta.color,
      secondaryColor: meta.secondaryColor,
      subtitle: meta.tagline,
      reachedStep: metrics.reachedStep
        ? `Step ${metrics.reachedStep.stepNumber}: ${metrics.reachedStep.title}`
        : undefined,
      reviewCount: metrics.reviewCount,
      feedbackCount: metrics.feedbackCount,
    };
  });
}

export function buildAggregateParticleItems(
  projects: ProjectDomainInputShape[]
): ParticleBarItem[] {
  if (projects.length === 0) {
    return [];
  }

  if (projects.length === 1) {
    return buildParticleChartItemsFromProject(projects[0]);
  }

  const keyFrequency = new Map<ProjectDomainKey, number>();
  const latestStateByKey = new Map<ProjectDomainKey, DomainWorkflowState>();
  const projectMaps = projects.map((p) => {
    const keys = resolveProjectDomainKeys(p);
    const workflows = getEffectiveDomainWorkflows(p);
    for (const k of keys) {
      keyFrequency.set(k, (keyFrequency.get(k) || 0) + 1);
      if (!latestStateByKey.has(k) && workflows[k]) {
        latestStateByKey.set(k, workflows[k]);
      }
    }
    return { keys, workflows };
  });

  const sortedKeys = Array.from(keyFrequency.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k]) => k);

  return sortedKeys.map((key) => {
    const meta = getSectionDisplayMeta(key, latestStateByKey.get(key));
    const matchingMetrics = projectMaps
      .filter((pm) => pm.keys.includes(key))
      .map((pm) => computeDomainMetrics(pm.workflows[key]));

    const avg = Math.round(
      matchingMetrics.reduce((acc, m) => acc + m.progress, 0) /
        Math.max(1, matchingMetrics.length)
    );
    const anyInReview = matchingMetrics.some((m) => m.status === "in_review");
    const anyInProgress = matchingMetrics.some((m) => m.status === "in_progress");
    const allDone =
      matchingMetrics.length > 0 &&
      matchingMetrics.every((m) => m.status === "completed");

    const status: ParticleBarItem["status"] = allDone
      ? "completed"
      : anyInReview
        ? "in_review"
        : anyInProgress || avg > 0
          ? "in_progress"
          : "not_started";

    return {
      key,
      label: meta.shortLabel,
      value: avg,
      status,
      color: meta.color,
      secondaryColor: meta.secondaryColor,
      subtitle: meta.tagline,
      reachedStep: `${matchingMetrics.length} project${matchingMetrics.length > 1 ? "s" : ""}`,
      reviewCount: matchingMetrics.reduce((acc, m) => acc + m.reviewCount, 0),
      feedbackCount: matchingMetrics.reduce((acc, m) => acc + m.feedbackCount, 0),
    };
  });
}

// ============================================================================
// Project-Scoped Cross-Domain Mismatch Guard
// ============================================================================

interface KeywordRule {
  term: string;
  weight: number;
}

const DOMAIN_KEYWORD_RULES: Record<KnownProjectDomainKey, KeywordRule[]> = {
  // Software & Full-Stack
  frontend: [
    { term: "frontend", weight: 4 },
    { term: "front-end", weight: 4 },
    { term: "front end", weight: 4 },
    { term: "ui/ux", weight: 3 },
    { term: "user interface", weight: 3 },
    { term: "navbar", weight: 3 },
    { term: "sidebar", weight: 3 },
    { term: "hero section", weight: 3 },
    { term: "landing page", weight: 3 },
    { term: "tailwind", weight: 3 },
    { term: "css", weight: 3 },
    { term: "scss", weight: 3 },
    { term: "react component", weight: 3 },
    { term: "jsx", weight: 3 },
    { term: "tsx", weight: 3 },
    { term: "figma", weight: 2 },
    { term: "responsive", weight: 2 },
    { term: "mobile layout", weight: 3 },
    { term: "button", weight: 2 },
    { term: "modal", weight: 2 },
    { term: "drawer", weight: 2 },
    { term: "dropdown", weight: 2 },
    { term: "tooltip", weight: 2 },
    { term: "animation", weight: 2 },
    { term: "dark mode", weight: 2 },
    { term: "typography", weight: 2 },
    { term: "hover state", weight: 2 },
    { term: "chart ui", weight: 2 },
    { term: "glassmorphism", weight: 2 },
    { term: "page layout", weight: 2 },
    { term: "ui", weight: 2 },
    { term: "ux", weight: 2 },
    { term: "component", weight: 1 },
    { term: "form styling", weight: 2 },
  ],
  backend: [
    { term: "backend", weight: 4 },
    { term: "back-end", weight: 4 },
    { term: "back end", weight: 4 },
    { term: "api endpoint", weight: 3 },
    { term: "rest api", weight: 3 },
    { term: "graphql", weight: 3 },
    { term: "route handler", weight: 3 },
    { term: "middleware", weight: 3 },
    { term: "jwt", weight: 3 },
    { term: "oauth", weight: 3 },
    { term: "auth token", weight: 3 },
    { term: "rate limit", weight: 3 },
    { term: "server action", weight: 3 },
    { term: "microservice", weight: 3 },
    { term: "controller", weight: 2 },
    { term: "cron job", weight: 2 },
    { term: "express", weight: 2 },
    { term: "fastapi", weight: 2 },
    { term: "api", weight: 2 },
    { term: "endpoint", weight: 2 },
    { term: "authentication", weight: 2 },
  ],
  database: [
    { term: "database", weight: 4 },
    { term: "postgres", weight: 3 },
    { term: "postgresql", weight: 3 },
    { term: "supabase table", weight: 3 },
    { term: "rls policy", weight: 3 },
    { term: "row level security", weight: 3 },
    { term: "foreign key", weight: 3 },
    { term: "migration", weight: 3 },
    { term: "sql", weight: 3 },
    { term: "prisma", weight: 3 },
    { term: "drizzle", weight: 3 },
    { term: "mongodb", weight: 3 },
    { term: "schema", weight: 2 },
    { term: "erd", weight: 2 },
    { term: "db index", weight: 3 },
  ],
  devops: [
    { term: "devops", weight: 4 },
    { term: "ci/cd", weight: 3 },
    { term: "docker", weight: 3 },
    { term: "kubernetes", weight: 3 },
    { term: "github actions", weight: 3 },
    { term: "vercel deploy", weight: 3 },
    { term: "playwright", weight: 3 },
    { term: "cypress", weight: 3 },
    { term: "e2e test", weight: 3 },
    { term: "unit test", weight: 2 },
    { term: "sentry", weight: 2 },
    { term: "lighthouse", weight: 2 },
    { term: "staging deploy", weight: 2 },
  ],
  integrations: [
    { term: "ai integration", weight: 4 },
    { term: "llm", weight: 3 },
    { term: "gemini", weight: 3 },
    { term: "openai", weight: 3 },
    { term: "stripe", weight: 3 },
    { term: "twilio", weight: 3 },
    { term: "sendgrid", weight: 3 },
    { term: "rag", weight: 3 },
    { term: "vector", weight: 2 },
    { term: "embedding", weight: 2 },
    { term: "webhook", weight: 2 },
  ],
  responsive_qa: [
    { term: "responsive qa", weight: 4 },
    { term: "accessibility", weight: 3 },
    { term: "wcag", weight: 3 },
    { term: "aria", weight: 3 },
    { term: "breakpoint", weight: 3 },
    { term: "screen reader", weight: 3 },
  ],

  // Content Writing
  research_brief: [
    { term: "research", weight: 3 },
    { term: "outline", weight: 4 },
    { term: "sources", weight: 3 },
    { term: "competitor analysis", weight: 3 },
    { term: "topic angle", weight: 3 },
    { term: "persona", weight: 2 },
    { term: "section structure", weight: 3 },
  ],
  drafting: [
    { term: "draft", weight: 3 },
    { term: "copywriting", weight: 4 },
    { term: "body copy", weight: 3 },
    { term: "headline", weight: 3 },
    { term: "opening hook", weight: 3 },
    { term: "cta", weight: 2 },
    { term: "tone of voice", weight: 3 },
    { term: "narrative", weight: 2 },
    { term: "paragraphs", weight: 2 },
  ],
  seo_formatting: [
    { term: "seo", weight: 4 },
    { term: "keyword", weight: 3 },
    { term: "keywords", weight: 3 },
    { term: "meta description", weight: 4 },
    { term: "meta title", weight: 4 },
    { term: "serp", weight: 3 },
    { term: "internal link", weight: 3 },
    { term: "alt text", weight: 3 },
    { term: "slug", weight: 2 },
  ],
  editorial_qa: [
    { term: "editorial", weight: 4 },
    { term: "proofread", weight: 4 },
    { term: "proofreading", weight: 4 },
    { term: "grammar", weight: 3 },
    { term: "fact check", weight: 3 },
    { term: "plagiarism", weight: 4 },
    { term: "copyedit", weight: 3 },
    { term: "typo", weight: 3 },
  ],
  publishing: [
    { term: "publish", weight: 3 },
    { term: "cms", weight: 3 },
    { term: "wordpress", weight: 3 },
    { term: "markdown export", weight: 3 },
    { term: "google doc", weight: 2 },
    { term: "final delivery", weight: 3 },
  ],

  // UI/UX Design
  discovery_ux: [
    { term: "user journey", weight: 3 },
    { term: "wireframe", weight: 4 },
    { term: "information architecture", weight: 4 },
    { term: "ux research", weight: 4 },
    { term: "sitemap", weight: 3 },
  ],
  visual_design: [
    { term: "color palette", weight: 3 },
    { term: "typography", weight: 3 },
    { term: "high-fidelity", weight: 3 },
    { term: "visual design", weight: 4 },
    { term: "moodboard", weight: 3 },
    { term: "figma screen", weight: 3 },
  ],
  prototyping: [
    { term: "prototype", weight: 4 },
    { term: "clickable flow", weight: 4 },
    { term: "micro-interaction", weight: 3 },
    { term: "transition", weight: 2 },
  ],
  design_handoff: [
    { term: "handoff", weight: 4 },
    { term: "svg export", weight: 3 },
    { term: "design specs", weight: 3 },
    { term: "token export", weight: 3 },
  ],

  // Marketing
  strategy_audit: [
    { term: "funnel audit", weight: 4 },
    { term: "channel audit", weight: 4 },
    { term: "icp", weight: 3 },
    { term: "roadmap", weight: 3 },
  ],
  creative_assets: [
    { term: "ad copy", weight: 4 },
    { term: "banner", weight: 3 },
    { term: "email template", weight: 3 },
    { term: "a/b copy", weight: 3 },
  ],
  campaign_setup: [
    { term: "utm", weight: 4 },
    { term: "pixel", weight: 4 },
    { term: "ad set", weight: 3 },
    { term: "budget cap", weight: 3 },
  ],
  analytics_opt: [
    { term: "attribution", weight: 3 },
    { term: "roas", weight: 4 },
    { term: "ctr", weight: 3 },
    { term: "conversion report", weight: 4 },
  ],

  // Video & Motion
  scripting: [
    { term: "script", weight: 4 },
    { term: "storyboard", weight: 4 },
    { term: "shot list", weight: 3 },
  ],
  production_edit: [
    { term: "rough cut", weight: 4 },
    { term: "motion graphics", weight: 4 },
    { term: "keyframe", weight: 3 },
    { term: "timeline edit", weight: 3 },
  ],
  sound_color: [
    { term: "audio mix", weight: 4 },
    { term: "color grade", weight: 4 },
    { term: "subtitles", weight: 3 },
    { term: "soundtrack", weight: 3 },
  ],
  export_delivery: [
    { term: "4k render", weight: 4 },
    { term: "aspect ratio", weight: 3 },
    { term: "thumbnail", weight: 3 },
  ],

  // Data & AI
  data_prep: [
    { term: "dataset", weight: 3 },
    { term: "chunking", weight: 4 },
    { term: "data cleaning", weight: 4 },
    { term: "pii", weight: 3 },
  ],
  evaluation_qa: [
    { term: "benchmark", weight: 3 },
    { term: "hallucination", weight: 4 },
    { term: "precision", weight: 3 },
    { term: "eval", weight: 3 },
  ],
  deployment_ops: [
    { term: "token usage", weight: 3 },
    { term: "cost alert", weight: 3 },
    { term: "tracing", weight: 3 },
  ],
};

function matchesTerm(lowerText: string, term: string): boolean {
  if (term.includes(" ") || term.includes("-") || term.includes("/")) {
    return lowerText.includes(term);
  }
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(lowerText);
}

const STOP_WORDS = new Set([
  "section",
  "project",
  "custom",
  "workflow",
  "review",
  "step",
  "with",
  "from",
  "that",
  "this",
  "your",
  "and",
  "for",
  "the",
]);

function getRulesForSection(
  domain: ProjectDomainKey,
  state?: DomainWorkflowState
): KeywordRule[] {
  const base = isKnownDomainKey(domain)
    ? [...DOMAIN_KEYWORD_RULES[domain]]
    : [];
  if (state?.label) {
    const labelLower = state.label.toLowerCase().trim();
    if (labelLower.length >= 3) {
      base.push({ term: labelLower, weight: 4 });
    }
    for (const token of labelLower.split(/[^a-z0-9]+/)) {
      if (token.length >= 4 && !STOP_WORDS.has(token)) {
        base.push({ term: token, weight: 2 });
      }
    }
  }
  return base;
}

export interface DomainMismatchResult {
  isMismatch: boolean;
  currentDomain: ProjectDomainKey;
  currentLabel: string;
  detectedDomain?: ProjectDomainKey;
  detectedLabel?: string;
  matchedKeywords: string[];
  message: string;
}

export function detectDomainMismatch(
  text: string,
  currentDomain: ProjectDomainKey,
  allowedDomains?: ProjectDomainKey[],
  workflows?: Record<string, DomainWorkflowState>
): DomainMismatchResult {
  const currentMeta = getSectionDisplayMeta(
    currentDomain,
    workflows?.[currentDomain]
  );
  const currentLabel = currentMeta.label;
  const trimmed = text.trim().toLowerCase();

  if (trimmed.length < 3) {
    return {
      isMismatch: false,
      currentDomain,
      currentLabel,
      matchedKeywords: [],
      message: "",
    };
  }

  const candidateDomains =
    allowedDomains && allowedDomains.length > 0
      ? allowedDomains
      : PROFILE_DOMAIN_LISTS.fullstack;

  const scores = new Map<ProjectDomainKey, { score: number; matches: string[] }>();
  for (const domain of candidateDomains) {
    scores.set(domain, { score: 0, matches: [] });
  }

  for (const domain of candidateDomains) {
    const rules = getRulesForSection(domain, workflows?.[domain]);
    const entry = scores.get(domain)!;
    for (const rule of rules) {
      if (matchesTerm(trimmed, rule.term)) {
        entry.score += rule.weight;
        entry.matches.push(rule.term);
      }
    }
  }

  const currentScore = scores.get(currentDomain)?.score ?? 0;
  let bestOther: ProjectDomainKey | undefined;
  let bestScore = 0;

  for (const domain of candidateDomains) {
    if (domain === currentDomain) continue;
    const s = scores.get(domain)?.score ?? 0;
    if (s > bestScore) {
      bestScore = s;
      bestOther = domain;
    }
  }

  if (bestOther && bestScore >= 2 && bestScore > currentScore) {
    const detectedLabel = getSectionDisplayMeta(
      bestOther,
      workflows?.[bestOther]
    ).label;
    const matchedKeywords = Array.from(
      new Set(scores.get(bestOther)?.matches || [])
    ).slice(0, 4);
    return {
      isMismatch: true,
      currentDomain,
      currentLabel,
      detectedDomain: bestOther,
      detectedLabel,
      matchedKeywords,
      message: `This is the ${currentLabel} section, but your entry appears to describe a ${detectedLabel} item (${matchedKeywords.join(", ")}). Switch to the ${detectedLabel} tab or revise your note.`,
    };
  }

  return {
    isMismatch: false,
    currentDomain,
    currentLabel,
    matchedKeywords: [],
    message: "",
  };
}
