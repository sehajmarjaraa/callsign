// callsignal analysis schema.
// Every judgment field carries evidence: a quote, the speaker, and where it
// came from in the call. The deterministic feature layer (hedging) is computed,
// not judged, so it carries counts and densities instead.

export type SignalLabel = "constructive" | "neutral" | "deteriorating";
export type CallSection = "prepared" | "qa";

export interface Evidence {
  /** Verbatim quote pulled from the transcript. */
  quote: string;
  /** Who said it. */
  speaker: string;
  /** Which part of the call, and a short framing of why it matters. */
  section: CallSection;
  context: string;
}

export interface Driver {
  title: string;
  detail: string;
  /** Signed contribution to the composite, in points. */
  contribution: number;
}

export interface Signal {
  label: SignalLabel;
  /** 0–100 composite, count-up animated in the hero and demo. */
  composite_score: number;
  /** Model self-reported confidence, 0–1. */
  confidence: number;
  drivers: Driver[];
}

export interface SentimentFeature {
  /** -1 (negative) … +1 (positive). */
  score: number;
  label: string;
  summary: string;
  evidence: Evidence[];
}

export interface ToneFeature {
  /** Three shares summing to ~1. */
  constructive: number;
  neutral: number;
  cautious: number;
  note: string;
}

export interface HedgeFeature {
  /** Hedge terms per 1,000 words, prepared remarks. */
  prepared_density: number;
  /** Hedge terms per 1,000 words, Q&A. */
  qa_density: number;
  prepared_count: number;
  qa_count: number;
  prepared_words: number;
  qa_words: number;
  /** Most frequent hedge terms detected, with counts. */
  top_terms: { term: string; count: number }[];
  note: string;
}

export type GuidanceDirection = "raised" | "reaffirmed" | "lowered" | "withdrawn";

export interface GuidanceFeature {
  direction: GuidanceDirection;
  metric: string;
  prior: string;
  updated: string;
  magnitude: string;
  evidence: Evidence[];
}

export type CapexTone = "expansionary" | "steady" | "disciplined" | "contractionary";

export interface CapexFeature {
  tone: CapexTone;
  summary: string;
  evidence: Evidence[];
}

export interface Deflection {
  question: string;
  answer: string;
  /** Why callsignal scored this as a non-answer or a direct answer. */
  assessment: string;
  is_non_answer: boolean;
}

export interface QaDefensivenessFeature {
  /** 0 (fully forthcoming) … 1 (highly defensive). */
  score: number;
  /** Share of analyst questions that received a non-answer. */
  non_answer_ratio: number;
  analyst_questions: number;
  non_answers: number;
  deflections: Deflection[];
}

export interface CautiousPhrase {
  phrase: string;
  speaker: string;
  section: CallSection;
  context: string;
}

export interface QoqDelta {
  metric: string;
  prior: number | string;
  current: number | string;
  /** Signed numeric delta when both sides are numeric. */
  delta: number;
  direction: "up" | "down" | "flat";
  /** Whether "up" is good for this metric (e.g. hedging up is bad). */
  higher_is_better: boolean;
  unit?: string;
}

export interface CallMeta {
  ticker: string;
  company: string;
  sector: string;
  quarter: string;
  /** Short human label for the selector. */
  archetype: string;
  one_liner: string;
  generated_by: string;
}

export interface Analysis {
  meta: CallMeta;
  signal: Signal;
  sentiment: SentimentFeature;
  tone: ToneFeature;
  hedging: HedgeFeature;
  guidance: GuidanceFeature;
  capex: CapexFeature;
  qa_defensiveness: QaDefensivenessFeature;
  cautious_phrases: CautiousPhrase[];
  qoq_deltas: QoqDelta[];
  narrative_shift: string;
}

export const SAMPLE_IDS = ["nvda", "tsla", "nflx"] as const;
export type SampleId = (typeof SAMPLE_IDS)[number];
