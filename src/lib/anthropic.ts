// Live mode only. This module calls api.anthropic.com directly from the
// browser using the visitor's own key. The key lives in React state, is sent
// nowhere except Anthropic, and is never written to localStorage.
//
// The default sample experience never imports or touches this file.

import { analyzeHedging, type HedgingFeature } from "./hedging";
import type {
  CapexFeature,
  GuidanceFeature,
  QaDefensivenessFeature,
  SentimentFeature,
  Signal,
  ToneFeature,
  CautiousPhrase,
} from "./schema";

export const DEFAULT_MODEL = "claude-sonnet-4-6";
const ANTHROPIC_VERSION = "2023-06-01";
const ENDPOINT = "https://api.anthropic.com/v1/messages";

// The judgment half of the result — everything the LLM produces. Hedging is
// computed deterministically and merged in separately.
export interface JudgmentResult {
  signal: Signal;
  sentiment: SentimentFeature;
  tone: ToneFeature;
  guidance: GuidanceFeature;
  capex: CapexFeature;
  qa_defensiveness: QaDefensivenessFeature;
  cautious_phrases: CautiousPhrase[];
  narrative_shift: string;
}

export interface LiveAnalysis extends JudgmentResult {
  hedging: HedgingFeature;
  model: string;
}

export class LiveError extends Error {
  kind: "auth" | "rate_limit" | "invalid_json" | "network" | "api";
  constructor(kind: LiveError["kind"], message: string) {
    super(message);
    this.kind = kind;
    this.name = "LiveError";
  }
}

const SYSTEM_PROMPT = `You are callsignal, an evidence-grounded equity-research analyst that scores earnings call transcripts into an auditable buy-side signal. You are rigorous, skeptical, and you never fabricate. Every judgment field MUST be supported by a verbatim quote taken from the transcript. If the transcript does not support a field, say so honestly rather than inventing detail.

Scoring rubric:
- composite_score is 0-100. 66-100 = constructive, 40-65 = neutral, 0-39 = deteriorating.
- Weigh: guidance direction (raised > reaffirmed > lowered > withdrawn), sentiment, Q&A directness vs. defensiveness, and the consistency between prepared remarks and Q&A.
- label MUST be one of "constructive", "neutral", "deteriorating" and MUST agree with composite_score banding.
- confidence is 0-1, reflecting how clearly the transcript supports your read.
- sentiment.score is -1 to +1.
- tone shares (constructive, neutral, cautious) must sum to approximately 1.
- guidance.direction is one of "raised", "reaffirmed", "lowered", "withdrawn". Extract metric, prior, updated, and magnitude verbatim where stated; use "not stated" if absent.
- capex.tone is one of "expansionary", "steady", "disciplined", "contractionary".
- qa_defensiveness.score and non_answer_ratio are 0-1. Count analyst questions, count non-answers, and list 2-3 representative deflections as question/answer pairs with an assessment of whether each is a genuine non-answer.
- cautious_phrases: exactly the three most consequential cautious phrases, each with speaker, section ("prepared" or "qa"), and context.
- narrative_shift: one sentence on how the framing changed versus the prior period, inferred from the transcript's own forward/backward language.

Evidence objects use: quote (verbatim), speaker, section ("prepared" or "qa"), context (why it matters).

Return ONLY a single valid JSON object, no markdown fences, no commentary.`;

function buildUserPrompt(transcript: string): string {
  return `Analyze the following earnings call transcript and return the JSON object described in your instructions. Do not compute hedging densities — those are handled separately. Focus on the judgment fields: signal, sentiment, tone, guidance, capex, qa_defensiveness, cautious_phrases, narrative_shift.

JSON shape:
{
  "signal": { "label": "...", "composite_score": 0, "confidence": 0, "drivers": [ { "title": "...", "detail": "...", "contribution": 0 } ] },
  "sentiment": { "score": 0, "label": "...", "summary": "...", "evidence": [ { "quote": "...", "speaker": "...", "section": "prepared|qa", "context": "..." } ] },
  "tone": { "constructive": 0, "neutral": 0, "cautious": 0, "note": "..." },
  "guidance": { "direction": "...", "metric": "...", "prior": "...", "updated": "...", "magnitude": "...", "evidence": [ ... ] },
  "capex": { "tone": "...", "summary": "...", "evidence": [ ... ] },
  "qa_defensiveness": { "score": 0, "non_answer_ratio": 0, "analyst_questions": 0, "non_answers": 0, "deflections": [ { "question": "...", "answer": "...", "assessment": "...", "is_non_answer": true } ] },
  "cautious_phrases": [ { "phrase": "...", "speaker": "...", "section": "prepared|qa", "context": "..." } ],
  "narrative_shift": "..."
}

TRANSCRIPT:
"""
${transcript}
"""`;
}

interface CallOpts {
  apiKey: string;
  transcript: string;
  model?: string;
}

async function rawCall(
  opts: CallOpts,
  extraUser?: string,
): Promise<string> {
  const messages: { role: "user" | "assistant"; content: string }[] = [
    { role: "user", content: buildUserPrompt(opts.transcript) },
  ];
  if (extraUser) {
    messages.push({
      role: "assistant",
      content: "{",
    });
  }

  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": opts.apiKey,
        "anthropic-version": ANTHROPIC_VERSION,
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: opts.model ?? DEFAULT_MODEL,
        max_tokens: 4096,
        temperature: 0,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });
  } catch (e) {
    throw new LiveError(
      "network",
      "Network error reaching api.anthropic.com. Check your connection and that direct browser access isn't blocked by an extension.",
    );
  }

  if (res.status === 401 || res.status === 403) {
    throw new LiveError(
      "auth",
      "Invalid or unauthorized API key. Check the key and that it has access to the model.",
    );
  }
  if (res.status === 429) {
    throw new LiveError(
      "rate_limit",
      "Rate limited by Anthropic (429). Wait a moment and try again.",
    );
  }
  if (!res.ok) {
    let detail = `${res.status}`;
    try {
      const body = await res.json();
      detail = body?.error?.message ?? detail;
    } catch {
      /* ignore */
    }
    throw new LiveError("api", `Anthropic API error: ${detail}`);
  }

  const data = await res.json();
  const text: string = (data?.content ?? [])
    .filter((b: { type: string }) => b.type === "text")
    .map((b: { text: string }) => b.text)
    .join("");
  // If we prefilled an assistant "{", the model continues from there.
  return extraUser ? "{" + text : text;
}

function extractJson(raw: string): string {
  // Strip accidental code fences and grab the outermost JSON object.
  const noFence = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = noFence.indexOf("{");
  const end = noFence.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return noFence;
  return noFence.slice(start, end + 1);
}

/**
 * Run the full live analysis: one LLM judgment call (with a single retry on
 * invalid JSON) plus the deterministic hedging feature computed in-browser.
 */
export async function runLiveAnalysis(opts: CallOpts): Promise<LiveAnalysis> {
  const model = opts.model ?? DEFAULT_MODEL;

  let judgment: JudgmentResult | null = null;
  let lastRaw = "";

  for (let attempt = 0; attempt < 2 && !judgment; attempt++) {
    // Second attempt prefills an assistant "{" to coerce clean JSON.
    const raw = await rawCall(opts, attempt === 1 ? "retry" : undefined);
    lastRaw = raw;
    try {
      judgment = JSON.parse(extractJson(raw)) as JudgmentResult;
    } catch {
      judgment = null;
    }
  }

  if (!judgment) {
    throw new LiveError(
      "invalid_json",
      `The model did not return valid JSON after one retry. Last response began: ${lastRaw.slice(0, 120)}…`,
    );
  }

  const hedging = analyzeHedging(opts.transcript);
  return { ...judgment, hedging, model };
}
