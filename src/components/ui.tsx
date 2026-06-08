import type { ReactNode } from "react";
import type { SignalLabel } from "../lib/schema";
import { statusOf } from "../lib/status";
import { useCountUp } from "../hooks/useCountUp";

/** Colored status pill — used only for the signal label. */
export function StatusBadge({
  label,
  size = "md",
}: {
  label: SignalLabel;
  size?: "sm" | "md";
}) {
  const s = statusOf(label);
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border ${s.border} ${s.bg} ${s.text} font-mono uppercase tracking-wider ${
        size === "sm" ? "px-2.5 py-1 text-2xs" : "px-3.5 py-1.5 text-xs"
      }`}
    >
      <span className={`relative flex h-2 w-2`}>
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full ${s.dot} opacity-40`}
        />
        <span className={`relative inline-flex h-2 w-2 rounded-full ${s.dot}`} />
      </span>
      {s.label}
    </span>
  );
}

/**
 * Composite score rendered as an SVG arc gauge with a count-up. The arc fills
 * to score/100 and the color follows the score band.
 */
export function ScoreDial({
  score,
  hex,
  deps = [],
  size = 168,
}: {
  score: number;
  hex: string;
  deps?: unknown[];
  size?: number;
}) {
  const animated = useCountUp(score, 1000, deps);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const circ = 2 * Math.PI * r;
  // Use a 270° sweep for a gauge feel.
  const sweep = 0.75;
  const dash = circ * sweep;
  const filled = (animated / 100) * dash;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-[135deg]"
      >
        <circle
          cx={cx}
          cy={cy(size)}
          r={r}
          fill="none"
          stroke="#1b212b"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
        />
        <circle
          cx={cx}
          cy={cy(size)}
          r={r}
          fill="none"
          stroke={hex}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circ}`}
          style={{
            filter: `drop-shadow(0 0 8px ${hex}66)`,
            transition: "stroke 0.4s ease",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-mono text-5xl font-semibold tabular-nums"
          style={{ color: hex }}
        >
          {Math.round(animated)}
        </span>
        <span className="mt-1 font-mono text-2xs uppercase tracking-[0.2em] text-bone-400">
          / 100
        </span>
      </div>
    </div>
  );
}
const cy = (size: number) => size / 2;

/** Horizontal three-segment tone breakdown bar. */
export function ToneBar({
  constructive,
  neutral,
  cautious,
}: {
  constructive: number;
  neutral: number;
  cautious: number;
}) {
  const total = constructive + neutral + cautious || 1;
  const segs = [
    { v: constructive, color: "#3ecf8e", label: "Constructive" },
    { v: neutral, color: "#7b8494", label: "Neutral" },
    { v: cautious, color: "#f0666f", label: "Cautious" },
  ];
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-ink-800">
        {segs.map((s) => (
          <div
            key={s.label}
            className="h-full transition-all duration-500"
            style={{ width: `${(s.v / total) * 100}%`, background: s.color }}
            title={`${s.label} ${Math.round((s.v / total) * 100)}%`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
        {segs.map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-sm"
              style={{ background: s.color }}
            />
            <span className="text-xs text-bone-300">{s.label}</span>
            <span className="font-mono text-xs tabular-nums text-bone-100">
              {Math.round((s.v / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Section header used inside feature cards. */
export function FeatureHead({
  title,
  tag,
  children,
}: {
  title: string;
  tag?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <h4 className="text-sm font-semibold text-bone-100">{title}</h4>
      {tag && <span className="chip shrink-0">{tag}</span>}
      {children}
    </div>
  );
}

/** A labelled mono metric. */
export function Metric({
  label,
  value,
  valueClass = "text-bone-100",
  hint,
}: {
  label: string;
  value: ReactNode;
  valueClass?: string;
  hint?: string;
}) {
  return (
    <div>
      <div className="font-mono text-2xs uppercase tracking-wider text-bone-400">
        {label}
      </div>
      <div className={`mt-1 font-mono text-lg tabular-nums ${valueClass}`}>
        {value}
      </div>
      {hint && <div className="mt-0.5 text-2xs text-bone-500">{hint}</div>}
    </div>
  );
}
