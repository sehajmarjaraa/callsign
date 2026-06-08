import type { SignalLabel } from "./schema";

// Maps the three signal labels to their semantic status palette.
// These colors are reserved for the signal only — never decorative.
export interface StatusTokens {
  label: string;
  text: string;
  bg: string;
  border: string;
  dot: string;
  ring: string;
  /** Raw hex for canvas/SVG fills. */
  hex: string;
}

export const STATUS: Record<SignalLabel, StatusTokens> = {
  constructive: {
    label: "Constructive",
    text: "text-good",
    bg: "bg-good-bg",
    border: "border-good/40",
    dot: "bg-good",
    ring: "ring-good/30",
    hex: "#3ecf8e",
  },
  neutral: {
    label: "Neutral",
    text: "text-warn",
    bg: "bg-warn-bg",
    border: "border-warn/40",
    dot: "bg-warn",
    ring: "ring-warn/30",
    hex: "#e0b341",
  },
  deteriorating: {
    label: "Deteriorating",
    text: "text-bad",
    bg: "bg-bad-bg",
    border: "border-bad/40",
    dot: "bg-bad",
    ring: "ring-bad/30",
    hex: "#f0666f",
  },
};

export function statusOf(label: SignalLabel): StatusTokens {
  return STATUS[label];
}

/** Score → status color band, for the composite dial. */
export function scoreHex(score: number): string {
  if (score >= 66) return STATUS.constructive.hex;
  if (score >= 40) return STATUS.neutral.hex;
  return STATUS.deteriorating.hex;
}
