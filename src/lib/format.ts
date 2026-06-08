// Small formatting helpers. Numbers are always rendered in mono with a sign
// where a sign carries meaning.

export function signed(n: number, digits = 0): string {
  const fixed = n.toFixed(digits);
  return n > 0 ? `+${fixed}` : fixed;
}

export function pct(n: number, digits = 0): string {
  return `${Math.round(n * 100 * 10 ** digits) / 10 ** digits}%`;
}

export function score100(n: number): string {
  return Math.round(n).toString().padStart(2, "0");
}

/** Direction glyph for QoQ deltas. */
export function arrow(direction: "up" | "down" | "flat"): string {
  if (direction === "up") return "▲";
  if (direction === "down") return "▼";
  return "■";
}
