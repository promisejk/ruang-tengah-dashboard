import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceArea, ReferenceDot } from "recharts";
import { useReducedMotion } from "motion/react";
import { COLORS } from "../config.js";
import ChartTooltip from "./ChartTooltip.jsx";

/*
  Chart building blocks on Recharts (a React chart library: you hand it
  an array of rows and say which field goes on which axis).
  Rules: one y-axis per chart, thin 2px lines, quiet grid, hover tooltip.
  A second series is grey and dashed, with a legend, so it never relies
  on color alone.
*/
const axis = { fontSize: 11, fill: COLORS.muted };
const grid = <CartesianGrid stroke={COLORS.line} strokeDasharray="0" vertical={false} />;

/*
  series: [{ key, label, color, dashed }]
  shade:  { from, to } x values to highlight (the selected date range)
  mark:   { x, y, label } one annotated point (the viral episode)
*/
export function LineTrend({ data, x = "x", series, yFormat, tipX = (v) => v, tipY = yFormat, height = 260, shade, mark, xTicks, yDomain = ["auto", "auto"] }) {
  const reduce = useReducedMotion();
  return (
    <div>
      {series.length > 1 && <Legend series={series} />}
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 16, right: 12, bottom: 0, left: 0 }}>
            {grid}
            {shade && <ReferenceArea x1={shade.from} x2={shade.to} fill={COLORS.accent} fillOpacity={0.07} ifOverflow="visible" />}
            <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={{ stroke: COLORS.line }} ticks={xTicks} tickFormatter={(v) => tipX(v, false)} minTickGap={24} />
            <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={yFormat} width={52} domain={yDomain} />
            <Tooltip
              cursor={{ stroke: COLORS.grey3, strokeWidth: 1 }}
              content={
                <ChartTooltip
                  rows={(payload, label) => ({
                    title: tipX(label, true),
                    items: payload.map((p) => {
                      const s = series.find((s) => s.key === p.dataKey);
                      return { label: s.label, value: tipY(p.value), color: s.color };
                    }),
                  })}
                />
              }
            />
            {series.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                stroke={s.color}
                strokeWidth={2}
                strokeDasharray={s.dashed ? "5 4" : undefined}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
                isAnimationActive={!reduce}
                animationDuration={700}
              />
            ))}
            {mark && (
              <ReferenceDot
                x={mark.x}
                y={mark.y}
                r={5}
                fill={COLORS.accent}
                stroke="#fff"
                strokeWidth={2}
                label={{ value: mark.label, position: "left", fontSize: 11, fill: COLORS.ink, fontWeight: 600, offset: 10 }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function Bars({ data, x = "x", y = "y", label, yFormat, tipX = (v) => v, tipY = yFormat, height = 220, highlightLast = false }) {
  const reduce = useReducedMotion();
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="28%">
          {grid}
          <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={{ stroke: COLORS.line }} tickFormatter={(v) => tipX(v, false)} minTickGap={16} />
          <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={yFormat} width={52} />
          <Tooltip
            cursor={{ fill: COLORS.page }}
            content={<ChartTooltip rows={(payload, l) => ({ title: tipX(l, true), items: [{ label, value: tipY(payload[0].value) }] })} />}
          />
          <Bar
            dataKey={y}
            radius={[4, 4, 0, 0]}
            isAnimationActive={!reduce}
            animationDuration={600}
            shape={(props) => {
              const last = highlightLast && props.index === data.length - 1;
              const { x: bx, y: by, width, height: h } = props;
              const r = Math.min(4, width / 2, h);
              return (
                <path
                  d={`M${bx},${by + h} V${by + r} Q${bx},${by} ${bx + r},${by} H${bx + width - r} Q${bx + width},${by} ${bx + width},${by + r} V${by + h} Z`}
                  fill={last || !highlightLast ? COLORS.accent : COLORS.grey3}
                />
              );
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Horizontal bars as plain HTML: easier to read than a chart for 5 rows.
export function HBarList({ rows, format }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <ul className="space-y-3.5">
      {rows.map((r, i) => (
        <li key={r.key}>
          <div className="mb-1.5 flex items-baseline justify-between text-sm">
            <span className="font-medium text-ink">{r.label}</span>
            <span className="font-semibold tabular-nums text-ink">{format(r.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-page">
            <div
              className="h-2 rounded-full transition-[width] duration-500"
              style={{ width: `${(r.value / max) * 100}%`, background: i === 0 ? COLORS.accent : COLORS.grey2 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Legend({ series }) {
  return (
    <ul className="mb-2 flex flex-wrap gap-4 text-xs text-body">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-2">
          <svg width="18" height="6" aria-hidden>
            <line x1="0" y1="3" x2="18" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.dashed ? "5 3" : undefined} />
          </svg>
          {s.label}
        </li>
      ))}
    </ul>
  );
}
