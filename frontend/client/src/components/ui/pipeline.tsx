"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  GitBranch,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type PipelineNodeStatus =
  | "completed"
  | "active"
  | "in_review"
  | "pending"
  | "blocked";

export interface PipelineNode {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  status: PipelineNodeStatus;
  progress: number;
  stepNumber?: number;
  owner?: string;
  reviewCount?: number;
  feedbackCount?: number;
  badgeText?: string;
  updatedAt?: string;
}

export interface PipelineEdge {
  from: string;
  to: string;
  label?: string;
}

export interface PipelineProps {
  nodes: PipelineNode[];
  edges?: PipelineEdge[];
  direction?: "auto" | "horizontal" | "vertical";
  speed?: number;
  autoplay?: boolean;
  selectedNodeId?: string;
  onNodeClick?: (node: PipelineNode) => void;
  accentColor?: string;
  showControls?: boolean;
  showGrid?: boolean;
  className?: string;
}

interface ConnectorGeometry {
  id: string;
  from: string;
  to: string;
  path: string;
  state: "completed" | "flowing" | "idle";
  label?: string;
  midX: number;
  midY: number;
}

const STATUS_STYLE: Record<
  PipelineNodeStatus,
  {
    label: string;
    border: string;
    bg: string;
    dot: string;
    badge: string;
    glow: string;
  }
> = {
  completed: {
    label: "Completed",
    border: "border-[#34D399]/45",
    bg: "bg-[#34D399]/[0.08]",
    dot: "bg-[#34D399]",
    badge: "bg-[#34D399]/15 text-[#34D399] border-[#34D399]/30",
    glow: "0 0 22px rgba(52, 211, 153, 0.16)",
  },
  active: {
    label: "Reached · Active",
    border: "border-[#8B9CFF]/70",
    bg: "bg-gradient-to-br from-[#8B9CFF]/[0.16] via-[#A78BFA]/[0.08] to-transparent",
    dot: "bg-[#8B9CFF]",
    badge: "bg-[#8B9CFF]/20 text-[#C7D2FE] border-[#8B9CFF]/45",
    glow: "0 0 28px rgba(139, 156, 255, 0.28)",
  },
  in_review: {
    label: "In Review",
    border: "border-[#FBBF24]/55",
    bg: "bg-[#FBBF24]/[0.09]",
    dot: "bg-[#FBBF24]",
    badge: "bg-[#FBBF24]/15 text-[#FDE68A] border-[#FBBF24]/35",
    glow: "0 0 24px rgba(251, 191, 36, 0.18)",
  },
  blocked: {
    label: "Changes Needed",
    border: "border-[#FB7185]/55",
    bg: "bg-[#FB7185]/[0.09]",
    dot: "bg-[#FB7185]",
    badge: "bg-[#FB7185]/15 text-[#FDA4AF] border-[#FB7185]/35",
    glow: "0 0 22px rgba(251, 113, 133, 0.2)",
  },
  pending: {
    label: "Pending",
    border: "border-white/[0.10]",
    bg: "bg-[#0D1425]/65",
    dot: "bg-[#64748B]",
    badge: "bg-white/[0.06] text-[#929DB3] border-white/[0.10]",
    glow: "none",
  },
};

function StatusIcon({ status }: { status: PipelineNodeStatus }) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="h-4 w-4 text-[#34D399]" />;
    case "active":
      return <Zap className="h-4 w-4 text-[#8B9CFF] animate-pulse" />;
    case "in_review":
      return <Eye className="h-4 w-4 text-[#FBBF24]" />;
    case "blocked":
      return <AlertTriangle className="h-4 w-4 text-[#FB7185]" />;
    default:
      return <Clock className="h-4 w-4 text-[#64748B]" />;
  }
}

export function Pipeline({
  nodes,
  edges,
  direction = "auto",
  speed = 1,
  autoplay = true,
  selectedNodeId,
  onNodeClick,
  accentColor = "#8B9CFF",
  showControls = true,
  showGrid = true,
  className,
}: PipelineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [layoutMode, setLayoutMode] = useState<"horizontal" | "vertical">(
    direction === "vertical" ? "vertical" : "horizontal"
  );
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [pulseIndex, setPulseIndex] = useState(0);
  const [geometries, setGeometries] = useState<ConnectorGeometry[]>([]);
  const [svgBounds, setSvgBounds] = useState({ width: 0, height: 0 });

  const resolvedEdges = useMemo<PipelineEdge[]>(() => {
    if (edges && edges.length > 0) return edges;
    const derived: PipelineEdge[] = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      derived.push({
        from: nodes[i].id,
        to: nodes[i + 1].id,
      });
    }
    return derived;
  }, [edges, nodes]);

  // Determine the furthest reached node index for flow visualization
  const reachedIndex = useMemo(() => {
    const activeIdx = nodes.findIndex(
      (n) => n.status === "active" || n.status === "in_review" || n.status === "blocked"
    );
    if (activeIdx >= 0) return activeIdx;
    let lastDone = -1;
    nodes.forEach((n, idx) => {
      if (n.status === "completed") lastDone = idx;
    });
    return Math.max(0, lastDone);
  }, [nodes]);

  // Auto-switch layout based on container width when direction === "auto"
  useEffect(() => {
    if (direction !== "auto") {
      setLayoutMode(direction);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const updateMode = () => {
      const w = el.clientWidth;
      setLayoutMode(w < 780 ? "vertical" : "horizontal");
    };
    updateMode();
    const ro = new ResizeObserver(updateMode);
    ro.observe(el);
    return () => ro.disconnect();
  }, [direction]);

  // Compute pixel-accurate SVG Bezier connectors between rendered nodes
  const recomputeConnectors = useCallback(() => {
    const root = containerRef.current;
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    setSvgBounds({ width: root.scrollWidth, height: root.scrollHeight });

    const next: ConnectorGeometry[] = [];
    for (const edge of resolvedEdges) {
      const fromEl = nodeRefs.current[edge.from];
      const toEl = nodeRefs.current[edge.to];
      if (!fromEl || !toEl) continue;

      const r1 = fromEl.getBoundingClientRect();
      const r2 = toEl.getBoundingClientRect();

      const fromNode = nodes.find((n) => n.id === edge.from);
      const toNode = nodes.find((n) => n.id === edge.to);

      let x1: number;
      let y1: number;
      let x2: number;
      let y2: number;
      let path: string;

      if (layoutMode === "horizontal") {
        x1 = r1.right - rootRect.left;
        y1 = r1.top + r1.height / 2 - rootRect.top;
        x2 = r2.left - rootRect.left;
        y2 = r2.top + r2.height / 2 - rootRect.top;
        const dx = Math.max(24, Math.abs(x2 - x1) * 0.45);
        path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      } else {
        x1 = r1.left + r1.width / 2 - rootRect.left;
        y1 = r1.bottom - rootRect.top;
        x2 = r2.left + r2.width / 2 - rootRect.left;
        y2 = r2.top - rootRect.top;
        const dy = Math.max(18, Math.abs(y2 - y1) * 0.45);
        path = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
      }

      let state: ConnectorGeometry["state"] = "idle";
      if (fromNode?.status === "completed" && toNode?.status === "completed") {
        state = "completed";
      } else if (
        fromNode?.status === "completed" ||
        fromNode?.status === "active" ||
        fromNode?.status === "in_review" ||
        toNode?.status === "active" ||
        toNode?.status === "in_review"
      ) {
        state = "flowing";
      }

      next.push({
        id: `${edge.from}->${edge.to}`,
        from: edge.from,
        to: edge.to,
        path,
        state,
        label: edge.label,
        midX: (x1 + x2) / 2,
        midY: (y1 + y2) / 2,
      });
    }
    setGeometries(next);
  }, [layoutMode, nodes, resolvedEdges]);

  useEffect(() => {
    const raf = requestAnimationFrame(recomputeConnectors);
    const el = containerRef.current;
    if (!el) return () => cancelAnimationFrame(raf);
    const ro = new ResizeObserver(() => recomputeConnectors());
    ro.observe(el);
    window.addEventListener("resize", recomputeConnectors);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", recomputeConnectors);
    };
  }, [recomputeConnectors]);

  // Sequential active step tracer pulse
  useEffect(() => {
    if (!isPlaying || nodes.length === 0) return;
    const activeLimit = Math.max(1, reachedIndex + 1);
    const intervalMs = Math.max(700, Math.round(1400 / Math.max(0.4, speed)));
    const timer = window.setInterval(() => {
      setPulseIndex((prev) => (prev + 1) % activeLimit);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, nodes.length, reachedIndex, speed]);

  // Upstream & downstream connected nodes when hovering a node
  const highlightedIds = useMemo(() => {
    if (!hoveredNodeId) return null;
    const set = new Set<string>([hoveredNodeId]);
    // Upstream walk
    const walk = (id: string, dir: "up" | "down") => {
      for (const e of resolvedEdges) {
        if (dir === "up" && e.to === id && !set.has(e.from)) {
          set.add(e.from);
          walk(e.from, "up");
        }
        if (dir === "down" && e.from === id && !set.has(e.to)) {
          set.add(e.to);
          walk(e.to, "down");
        }
      }
    };
    walk(hoveredNodeId, "up");
    walk(hoveredNodeId, "down");
    return set;
  }, [hoveredNodeId, resolvedEdges]);

  const completedCount = nodes.filter((n) => n.status === "completed").length;
  const flowDuration = `${(1.8 / Math.max(0.4, speed)).toFixed(2)}s`;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0B1222]/85 p-4 sm:p-5 backdrop-blur-xl",
        className
      )}
    >
      {/* Subtle architectural grid background */}
      {showGrid && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(139,156,255,0.35) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
      )}

      {/* Pipeline Controls & Status Strip */}
      {showControls && (
        <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B9CFF]/35 bg-[#8B9CFF]/15 px-2.5 py-1 font-semibold text-[#C7D2FE]">
              <GitBranch className="h-3.5 w-3.5 text-[#8B9CFF]" />
              <span>Live Workflow Pipeline</span>
            </span>
            <span className="text-[#929DB3]">
              {completedCount}/{nodes.length} steps complete
            </span>
            {nodes[reachedIndex] && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.05] px-2.5 py-0.5 text-[11px] text-[#F4F6FC]">
                <Sparkles className="h-3 w-3 text-[#34D399]" />
                Reached: <strong>{nodes[reachedIndex].title}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.10] bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-[#F4F6FC] hover:border-[#8B9CFF]/45 transition-colors"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3 w-3 text-[#8B9CFF]" />
                  <span>Pause Flow</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 text-[#34D399]" />
                  <span>Play Flow</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setPulseIndex(0)}
              title="Replay pipeline pulse"
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.10] bg-white/[0.05] px-2 py-1 text-[11px] text-[#929DB3] hover:text-[#F4F6FC] transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
            {direction === "auto" && (
              <button
                type="button"
                onClick={() =>
                  setLayoutMode((m) =>
                    m === "horizontal" ? "vertical" : "horizontal"
                  )
                }
                className="inline-flex items-center rounded-lg border border-white/[0.10] bg-white/[0.05] px-2.5 py-1 text-[11px] text-[#929DB3] hover:text-[#F4F6FC] transition-colors"
              >
                {layoutMode === "horizontal" ? "Vertical View" : "Horizontal View"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Graph Canvas */}
      <div ref={containerRef} className="relative z-10 overflow-x-auto pb-2">
        {/* SVG Edges & Animated Flowing Packets */}
        {svgBounds.width > 0 && svgBounds.height > 0 && (
          <svg
            aria-hidden
            width={svgBounds.width}
            height={svgBounds.height}
            className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible"
          >
            <defs>
              <linearGradient id="brPipeActiveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#34D399" stopOpacity="0.95" />
                <stop offset="50%" stopColor={accentColor} stopOpacity="0.95" />
                <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.95" />
              </linearGradient>
              <filter id="brPipeGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {geometries.map((g, idx) => {
              const isDimmed =
                highlightedIds !== null &&
                !(highlightedIds.has(g.from) && highlightedIds.has(g.to));
              const isActiveFlow = g.state === "completed" || g.state === "flowing";
              const stroke =
                g.state === "completed"
                  ? "#34D399"
                  : g.state === "flowing"
                    ? "url(#brPipeActiveGrad)"
                    : "rgba(146, 157, 179, 0.25)";

              return (
                <g key={g.id} opacity={isDimmed ? 0.22 : 1}>
                  {/* Base track */}
                  <path
                    d={g.path}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  {/* Colored connection */}
                  <path
                    d={g.path}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isActiveFlow ? 2.4 : 1.5}
                    strokeDasharray={g.state === "idle" ? "5 5" : undefined}
                    strokeLinecap="round"
                    filter={isActiveFlow ? "url(#brPipeGlow)" : undefined}
                  />
                  {/* Flowing data packet */}
                  {isPlaying && isActiveFlow && (
                    <>
                      <circle r={4} fill="#F4F6FC" filter="url(#brPipeGlow)">
                        <animateMotion
                          dur={flowDuration}
                          repeatCount="indefinite"
                          begin={`${(idx * 0.28).toFixed(2)}s`}
                          path={g.path}
                        />
                      </circle>
                      <circle
                        r={2.5}
                        fill={g.state === "completed" ? "#34D399" : accentColor}
                      >
                        <animateMotion
                          dur={flowDuration}
                          repeatCount="indefinite"
                          begin={`${(idx * 0.28 + 0.75).toFixed(2)}s`}
                          path={g.path}
                        />
                      </circle>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        )}

        {/* Workflow Nodes */}
        <div
          className={cn(
            "relative z-10 flex gap-6 sm:gap-8",
            layoutMode === "horizontal"
              ? "flex-row items-stretch min-w-max py-2 px-1"
              : "flex-col items-stretch py-1"
          )}
        >
          {nodes.map((node, index) => {
            const style = STATUS_STYLE[node.status];
            const isSelected = selectedNodeId === node.id;
            const isReached = index === reachedIndex;
            const isPulsed = isPlaying && index === pulseIndex;
            const isDimmed =
              highlightedIds !== null && !highlightedIds.has(node.id);

            return (
              <button
                key={node.id}
                ref={(el) => {
                  nodeRefs.current[node.id] = el;
                }}
                type="button"
                onClick={() => onNodeClick?.(node)}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                style={{
                  boxShadow: isSelected
                    ? `0 0 0 2px ${accentColor}, ${style.glow}`
                    : isPulsed
                      ? `0 0 26px rgba(139,156,255,0.30)`
                      : style.glow,
                }}
                className={cn(
                  "group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-200",
                  layoutMode === "horizontal"
                    ? "w-[225px] shrink-0"
                    : "w-full",
                  style.border,
                  style.bg,
                  isSelected && "scale-[1.015]",
                  isDimmed ? "opacity-40" : "hover:-translate-y-0.5 hover:border-[#8B9CFF]"
                )}
              >
                {/* Animated glowing beam on reached/active step */}
                {(isReached || isPulsed) && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -top-2.5 right-3 inline-flex items-center gap-1 rounded-full border border-[#8B9CFF]/60 bg-[#0F172A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C7D2FE] shadow-md"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#34D399] animate-ping" />
                    <span>{node.status === "completed" ? "Latest" : "Reached"}</span>
                  </span>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#929DB3]">
                      <span
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-[#080D1A]",
                          node.status === "completed"
                            ? "bg-[#34D399]"
                            : node.status === "active"
                              ? "bg-[#8B9CFF]"
                              : node.status === "in_review"
                                ? "bg-[#FBBF24]"
                                : node.status === "blocked"
                                  ? "bg-[#FB7185]"
                                  : "bg-[#334155] text-[#CBD5E1]"
                        )}
                      >
                        {node.stepNumber ?? index + 1}
                      </span>
                      <span>Step {node.stepNumber ?? index + 1}</span>
                    </span>
                    <StatusIcon status={node.status} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#F4F6FC] leading-snug">
                      {node.title}
                    </p>
                    {node.subtitle && (
                      <p className="mt-0.5 text-[11px] text-[#929DB3] line-clamp-2">
                        {node.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 space-y-2 pt-2 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        style.badge
                      )}
                    >
                      {node.badgeText || style.label}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#F4F6FC] tabular-nums">
                      {node.progress}%
                    </span>
                  </div>

                  {/* Step mini progress bar */}
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, Math.min(100, node.progress))}%`,
                        background:
                          node.status === "completed"
                            ? "#34D399"
                            : node.status === "in_review"
                              ? "#FBBF24"
                              : node.status === "blocked"
                                ? "#FB7185"
                                : `linear-gradient(90deg, ${accentColor}, #A78BFA)`,
                      }}
                    />
                  </div>

                  {(node.reviewCount !== undefined ||
                    node.feedbackCount !== undefined) && (
                    <div className="flex items-center justify-between text-[10px] text-[#929DB3]">
                      <span>{node.reviewCount ?? 0} reviews</span>
                      <span>{node.feedbackCount ?? 0} feedback</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-[11px] text-[#929DB3]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#34D399]" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#8B9CFF]" />
            Active / Reached
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#FBBF24]" />
            In Review
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#64748B]" />
            Pending
          </span>
        </div>
        <span>Click any step node to inspect or update progress</span>
      </div>
    </div>
  );
}
