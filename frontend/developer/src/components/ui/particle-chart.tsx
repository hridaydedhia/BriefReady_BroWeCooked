"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Activity, ArrowUpRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ParticleBarItem } from "@/types";

export type { ParticleBarItem };

export interface ParticleChartProps {
  items: ParticleBarItem[];
  height?: number;
  activeKey?: string;
  onBarClick?: (item: ParticleBarItem) => void;
  showFlows?: boolean;
  className?: string;
}

interface SandParticle {
  barIndex: number;
  xOffset: number; // normalized -0.45..0.45 inside tube
  y: number;
  vy: number;
  vx: number;
  radius: number;
  alpha: number;
  kind: "pour" | "bridge";
  targetBarIndex?: number;
  t?: number;
}

const STATUS_BADGE: Record<
  ParticleBarItem["status"],
  { text: string; classes: string }
> = {
  completed: {
    text: "Completed",
    classes: "border-[#34D399]/35 bg-[#34D399]/15 text-[#34D399]",
  },
  in_progress: {
    text: "In Progress",
    classes: "border-[#8B9CFF]/40 bg-[#8B9CFF]/15 text-[#C7D2FE]",
  },
  in_review: {
    text: "In Review",
    classes: "border-[#FBBF24]/40 bg-[#FBBF24]/15 text-[#FDE68A]",
  },
  not_started: {
    text: "Queued",
    classes: "border-white/[0.12] bg-white/[0.06] text-[#929DB3]",
  },
};

export function ParticleChart({
  items,
  height = 250,
  activeKey,
  onBarClick,
  showFlows = true,
  className,
}: ParticleChartProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const itemsRef = useRef<ParticleBarItem[]>(items);
  itemsRef.current = items;

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 640, height });

  // Track container width via ResizeObserver
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      setSize({
        width: Math.max(300, el.clientWidth),
        height,
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);

  // Precompute tube geometry for hit-testing & canvas rendering
  const tubeLayout = useMemo(() => {
    const count = Math.max(1, items.length);
    const padX = 24;
    const topPad = 24;
    const bottomPad = 14;
    const usableW = Math.max(200, size.width - padX * 2);
    const slotW = usableW / count;
    const tubeW = Math.min(72, Math.max(36, slotW * 0.58));
    const tubeH = Math.max(120, size.height - topPad - bottomPad);

    return items.map((item, idx) => {
      const cx = padX + slotW * idx + slotW / 2;
      const x = cx - tubeW / 2;
      const y = topPad;
      const fillRatio = Math.max(0, Math.min(1, item.value / 100));
      const fillH = Math.max(item.value > 0 ? 8 : 0, tubeH * fillRatio);
      return {
        idx,
        cx,
        x,
        y,
        w: tubeW,
        h: tubeH,
        fillTop: y + tubeH - fillH,
        fillH,
      };
    });
  }, [items, size.height, size.width]);

  const tubeLayoutRef = useRef(tubeLayout);
  tubeLayoutRef.current = tubeLayout;

  // Live active particle physics simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: SandParticle[] = [];
    const currentItems = itemsRef.current;

    // Seed pouring particles for every active/non-empty bar
    currentItems.forEach((item, idx) => {
      const pourCount = item.status === "not_started" ? 6 : 22;
      for (let p = 0; p < pourCount; p++) {
        particles.push({
          barIndex: idx,
          xOffset: (Math.random() - 0.5) * 0.72,
          y: Math.random() * size.height,
          vy: 0.9 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 0.18,
          radius: 1.2 + Math.random() * 1.7,
          alpha: 0.45 + Math.random() * 0.55,
          kind: "pour",
        });
      }
      if (showFlows && idx < currentItems.length - 1) {
        const bridgeCount =
          item.value > 0 || currentItems[idx + 1]?.value > 0 ? 10 : 3;
        for (let b = 0; b < bridgeCount; b++) {
          particles.push({
            barIndex: idx,
            targetBarIndex: idx + 1,
            xOffset: 0,
            y: 0,
            vy: 0,
            vx: 0.008 + Math.random() * 0.009,
            radius: 1.4 + Math.random() * 1.3,
            alpha: 0.55 + Math.random() * 0.45,
            kind: "bridge",
            t: Math.random(),
          });
        }
      }
    });

    let rafId = 0;
    let tick = 0;

    const drawRoundedRect = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    };

    const render = () => {
      tick += 0.035;
      const layout = tubeLayoutRef.current;
      const list = itemsRef.current;

      ctx.clearRect(0, 0, size.width, size.height);

      // 1. Draw glowing glass bridge conduits between adjacent tubes
      if (showFlows && layout.length > 1) {
        for (let i = 0; i < layout.length - 1; i++) {
          const a = layout[i];
          const b = layout[i + 1];
          const bridgeY = a.y + a.h * 0.68;
          const xStart = a.x + a.w;
          const xEnd = b.x;
          if (xEnd <= xStart) continue;

          const grad = ctx.createLinearGradient(xStart, bridgeY, xEnd, bridgeY);
          grad.addColorStop(0, list[i]?.color || "#8B9CFF");
          grad.addColorStop(1, list[i + 1]?.color || "#A78BFA");

          ctx.save();
          ctx.strokeStyle = "rgba(255,255,255,0.12)";
          ctx.lineWidth = 8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(xStart - 2, bridgeY);
          ctx.bezierCurveTo(
            (xStart + xEnd) / 2,
            bridgeY - 12,
            (xStart + xEnd) / 2,
            bridgeY + 12,
            xEnd + 2,
            bridgeY
          );
          ctx.stroke();

          ctx.strokeStyle = grad;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 2. Draw each glass tube, sand body, specular rim & nozzle
      layout.forEach((box, idx) => {
        const item = list[idx];
        if (!item) return;
        const primary = item.color || "#8B9CFF";
        const secondary = item.secondaryColor || "#A78BFA";

        // Top pouring nozzle
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        drawRoundedRect(box.cx - 10, box.y - 14, 20, 8, 4);
        ctx.fill();
        ctx.fillStyle = primary;
        ctx.globalAlpha = item.status === "not_started" ? 0.3 : 0.85;
        ctx.beginPath();
        ctx.arc(box.cx, box.y - 6, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Outer glass tube body
        ctx.save();
        drawRoundedRect(box.x, box.y, box.w, box.h, 14);
        ctx.fillStyle = "rgba(13, 20, 37, 0.72)";
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle =
          hoveredIdx === idx || activeKey === item.key
            ? primary
            : "rgba(255, 255, 255, 0.16)";
        ctx.stroke();
        ctx.clip();

        // Horizontal graduation ticks inside glass
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1;
        for (let g = 1; g <= 3; g++) {
          const gy = box.y + (box.h * g) / 4;
          ctx.beginPath();
          ctx.moveTo(box.x + 6, gy);
          ctx.lineTo(box.x + 14, gy);
          ctx.stroke();
        }

        // Settled luminous sand column with gentle animated dune wave
        if (box.fillH > 0) {
          const waveAmp = item.status === "in_progress" || item.status === "in_review" ? 2.8 : 1.1;
          const sandGrad = ctx.createLinearGradient(0, box.fillTop, 0, box.y + box.h);
          sandGrad.addColorStop(0, secondary);
          sandGrad.addColorStop(0.35, primary);
          sandGrad.addColorStop(1, primary);

          ctx.beginPath();
          ctx.moveTo(box.x, box.y + box.h);
          ctx.lineTo(box.x, box.fillTop);
          const steps = 12;
          for (let s = 0; s <= steps; s++) {
            const sx = box.x + (box.w * s) / steps;
            const sy =
              box.fillTop +
              Math.sin(tick * 1.4 + idx * 1.1 + s * 0.65) * waveAmp;
            ctx.lineTo(sx, sy);
          }
          ctx.lineTo(box.x + box.w, box.y + box.h);
          ctx.closePath();
          ctx.fillStyle = sandGrad;
          ctx.globalAlpha = 0.88;
          ctx.fill();

          // Subtle shimmering sand grains inside the filled column
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = "#F4F6FC";
          for (let g = 0; g < 14; g++) {
            const gx =
              box.x +
              6 +
              ((Math.sin(g * 19.3 + idx * 7.1 + tick * 0.2) * 0.5 + 0.5) *
                (box.w - 12));
            const gy =
              box.fillTop +
              4 +
              ((Math.cos(g * 11.7 + idx * 3.7) * 0.5 + 0.5) *
                Math.max(4, box.fillH - 8));
            ctx.fillRect(gx, gy, 1.5, 1.5);
          }
        }

        // Specular vertical glass reflection highlight
        const specGrad = ctx.createLinearGradient(box.x, 0, box.x + box.w * 0.32, 0);
        specGrad.addColorStop(0, "rgba(255,255,255,0.16)");
        specGrad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = specGrad;
        ctx.fillRect(box.x + 2, box.y + 4, box.w * 0.28, box.h - 8);
        ctx.restore();
      });

      // 3. Update & render pouring + inter-tube flowing particles
      for (const p of particles) {
        if (p.kind === "pour") {
          const box = layout[p.barIndex];
          const item = list[p.barIndex];
          if (!box || !item) continue;

          const speedMult =
            item.status === "in_progress"
              ? 1.25
              : item.status === "in_review"
                ? 0.95
                : item.status === "completed"
                  ? 0.65
                  : 0.4;

          p.y += p.vy * speedMult;
          p.xOffset += p.vx * 0.02;
          if (p.xOffset > 0.38 || p.xOffset < -0.38) p.vx *= -1;

          const targetY = Math.max(box.y + 8, box.fillTop + 2);
          if (p.y >= targetY || p.y < box.y - 6) {
            p.y = box.y - 4 + Math.random() * 6;
            p.xOffset = (Math.random() - 0.5) * 0.35;
          }

          const px = box.cx + p.xOffset * box.w;
          ctx.save();
          ctx.fillStyle = item.secondaryColor || item.color || "#8B9CFF";
          ctx.globalAlpha = p.alpha * (item.status === "not_started" ? 0.35 : 0.95);
          ctx.beginPath();
          ctx.arc(px, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "bridge" && p.targetBarIndex !== undefined) {
          const a = layout[p.barIndex];
          const b = layout[p.targetBarIndex];
          const itemA = list[p.barIndex];
          if (!a || !b || !itemA) continue;
          const xStart = a.x + a.w;
          const xEnd = b.x;
          if (xEnd <= xStart) continue;

          p.t = ((p.t ?? 0) + p.vx) % 1;
          const t = p.t;
          const bridgeY = a.y + a.h * 0.68;
          const px = xStart + (xEnd - xStart) * t;
          const py = bridgeY + Math.sin(t * Math.PI * 2) * -4;

          ctx.save();
          ctx.fillStyle = itemA.color || "#8B9CFF";
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [activeKey, hoveredIdx, showFlows, size.height, size.width]);

  const hoveredItem = hoveredIdx !== null ? items[hoveredIdx] : null;

  return (
    <div
      className={cn(
        "relative rounded-2xl border border-white/[0.10] bg-[#0B1222]/85 p-4 backdrop-blur-xl",
        className
      )}
    >
      {/* Active Live Header Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/35 bg-[#34D399]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#34D399]">
            <span className="h-2 w-2 rounded-full bg-[#34D399] animate-pulse" />
            <span>Active Particle Flow</span>
          </span>
          <span className="text-[#929DB3]">
            Sand levels &amp; inter-tube bridges reflect live domain progress
          </span>
        </div>
        {hoveredItem && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#111B30]/95 px-2.5 py-1 text-[11px] text-[#F4F6FC]">
            <Activity className="h-3 w-3 text-[#8B9CFF]" />
            <span className="font-semibold">{hoveredItem.label}:</span>
            <span className="font-mono font-bold">{hoveredItem.value}%</span>
            {hoveredItem.reachedStep && (
              <span className="text-[#929DB3]">· {hoveredItem.reachedStep}</span>
            )}
          </div>
        )}
      </div>

      {/* Canvas + Interactive Hit-Targets */}
      <div ref={wrapRef} className="relative w-full">
        <canvas
          ref={canvasRef}
          style={{ width: size.width, height: size.height }}
          className="block w-full"
        />

        {/* Invisible accessible interactive overlay columns over each tube */}
        <div className="pointer-events-none absolute inset-0 flex">
          {tubeLayout.map((box, idx) => {
            const item = items[idx];
            if (!item) return null;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onBarClick?.(item)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{
                  left: box.x - 6,
                  top: box.y - 10,
                  width: box.w + 12,
                  height: box.h + 16,
                }}
                aria-label={`${item.label}: ${item.value}% (${STATUS_BADGE[item.status].text})`}
                className="pointer-events-auto absolute rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B9CFF]/60"
              >
                {/* Percentage Floating Pill */}
                <span
                  className={cn(
                    "absolute left-1/2 top-2 -translate-x-1/2 rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold backdrop-blur-md transition-transform",
                    hoveredIdx === idx || activeKey === item.key
                      ? "scale-110 border-[#8B9CFF]/60 bg-[#0F172A]/95 text-[#F4F6FC]"
                      : "border-white/[0.14] bg-[#0F172A]/80 text-[#F4F6FC]"
                  )}
                >
                  {item.value}%
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Domain Labels & Live Status Footers */}
      <div
        className="mt-2 grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${Math.max(1, items.length)}, minmax(0, 1fr))`,
        }}
      >
        {items.map((item, idx) => {
          const badge = STATUS_BADGE[item.status];
          const isHovered = hoveredIdx === idx || activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onBarClick?.(item)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={cn(
                "group flex flex-col items-center rounded-xl border px-2 py-2 text-center transition-all",
                isHovered
                  ? "border-[#8B9CFF]/55 bg-white/[0.08]"
                  : "border-white/[0.08] bg-white/[0.03] hover:border-white/[0.18]"
              )}
            >
              <div className="flex items-center gap-1 text-xs font-semibold text-[#F4F6FC]">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.label}</span>
                {onBarClick && (
                  <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 text-[#8B9CFF] transition-opacity shrink-0" />
                )}
              </div>
              <span
                className={cn(
                  "mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium",
                  badge.classes
                )}
              >
                {badge.text}
              </span>
              {item.reachedStep && (
                <p className="mt-1 line-clamp-1 text-[10px] text-[#929DB3]">
                  <Sparkles className="mr-0.5 inline h-2.5 w-2.5 text-[#8B9CFF]" />
                  {item.reachedStep}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
