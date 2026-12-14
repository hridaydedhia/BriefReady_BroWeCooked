"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  backgroundColor: "var(--br-surface)",
  border: "1px solid var(--br-border)",
  borderRadius: "8px",
  color: "var(--br-text)",
  fontSize: "12px",
  boxShadow: "0 4px 14px rgba(32, 43, 60, 0.08)",
};

export function StatusDonutChart({
  data,
}: {
  data: { name: string; value: number; color: string }[];
}) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={46}
              outerRadius={68}
              paddingAngle={3}
              stroke="var(--br-surface)"
              strokeWidth={2}
            >
              {data.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex-1 space-y-2.5 w-full">
        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between text-xs border-b border-[var(--br-border)] pb-1.5 last:border-b-0 last:pb-0"
          >
            <span className="inline-flex items-center gap-2 text-[var(--br-text-secondary)]">
              <span
                className="h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
            <span className="font-semibold text-[var(--br-text)] tabular-nums">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MilestoneBarChart({
  data,
}: {
  data: { name: string; completed: number; pending: number }[];
}) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={4}>
          <CartesianGrid stroke="var(--br-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "var(--br-text-secondary)", fontSize: 11 }}
            axisLine={{ stroke: "var(--br-border)" }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "var(--br-text-secondary)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={24}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar
            dataKey="completed"
            name="Completed"
            fill="#5DAA79"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="pending"
            name="Pending"
            fill="#3478C8"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProgressTrendLineChart({
  data,
}: {
  data: { week: string; progress: number }[];
}) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="brProgressFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3478C8" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#3478C8" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--br-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="week"
            tick={{ fill: "var(--br-text-secondary)", fontSize: 11 }}
            axisLine={{ stroke: "var(--br-border)" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "var(--br-text-secondary)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Area
            type="monotone"
            dataKey="progress"
            name="Completion %"
            stroke="#3478C8"
            strokeWidth={2}
            fill="url(#brProgressFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProjectProgressBarChart({
  data,
}: {
  data: { name: string; progress: number; hours: number }[];
}) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={4}>
          <CartesianGrid stroke="var(--br-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "var(--br-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "var(--br-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar
            dataKey="progress"
            name="Live Progress %"
            fill="var(--br-chart-3)"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="hours"
            name="Hours Logged"
            fill="var(--br-chart-2)"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
