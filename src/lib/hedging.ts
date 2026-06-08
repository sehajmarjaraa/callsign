// Deterministic hedge-language counter — the feature layer that does NOT use
// the LLM. Reimplemented here so live mode computes hedging in the browser with
// the exact same rules as the offline callsignal pipeline:
//   - whole-word, case-insensitive matching
//   - multi-word hedge phrases supported
//   - a 3-token negation window (a preceding negator cancels the hedge,
//     e.g. "no uncertainty", "not difficult to say")
//   - density normalized per 1,000 words
//   - prepared remarks vs Q&A counted separately

export const HEDGE_TERMS: string[] = [
  "roughly",
  "approximately",
  "about",
  "somewhat",
  "a bit",
  "we believe",
  "we think",
  "we feel",
  "should",
  "could",
  "might",
  "may",
  "potentially",
  "possibly",
  "perhaps",
  "uncertain",
  "uncertainty",
  "unclear",
  "difficult to say",
  "difficult to predict",
  "hard to say",
  "hard to predict",
  "hard to disaggregate",
  "we expect",
  "we would expect",
  "a quarter or two",
  "more weighted toward",
  "more or less",
  "to some extent",
  "in general",
  "broadly",
  "reasonably",
  "tend to",
  "appears to",
  "seems to",
  "our best estimate",
  "we'd characterize",
  "imperfect",
];

const NEGATORS = new Set([
  "no",
  "not",
  "never",
  "without",
  "n't",
  "nothing",
  "hardly",
  "neither",
]);

export interface HedgeResult {
  count: number;
  words: number;
  density: number; // per 1,000 words
  matches: { term: string; count: number }[];
}

function wordTokens(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9']+/g);
  return matches ?? [];
}

/** Count hedges in a single block of text with the negation window applied. */
export function countHedges(text: string): HedgeResult {
  const tokens = wordTokens(text);
  const words = tokens.length;
  const perTerm = new Map<string, number>();
  let count = 0;

  // Sort phrases longest-first so multi-word phrases win over their prefixes.
  const terms = [...HEDGE_TERMS].sort(
    (a, b) => b.split(" ").length - a.split(" ").length,
  );

  // Track which token indices were already consumed by a longer phrase so we
  // don't double-count overlapping matches.
  const consumed = new Array<boolean>(tokens.length).fill(false);

  for (const term of terms) {
    const parts = wordTokens(term);
    const span = parts.length;
    for (let i = 0; i + span <= tokens.length; i++) {
      if (consumed[i]) continue;
      let hit = true;
      for (let j = 0; j < span; j++) {
        if (tokens[i + j] !== parts[j]) {
          hit = false;
          break;
        }
      }
      if (!hit) continue;

      // 3-token negation window immediately preceding the match.
      let negated = false;
      for (let k = Math.max(0, i - 3); k < i; k++) {
        if (NEGATORS.has(tokens[k])) {
          negated = true;
          break;
        }
      }
      if (negated) continue;

      for (let j = 0; j < span; j++) consumed[i + j] = true;
      count += 1;
      perTerm.set(term, (perTerm.get(term) ?? 0) + 1);
    }
  }

  const matches = [...perTerm.entries()]
    .map(([term, c]) => ({ term, count: c }))
    .sort((a, b) => b.count - a.count);

  return {
    count,
    words,
    density: words > 0 ? (count / words) * 1000 : 0,
    matches,
  };
}

/**
 * Split a transcript into prepared remarks and Q&A. The boundary is the first
 * occurrence of a Q&A marker (operator handoff to questions, a
 * "question-and-answer" header, or the first analyst turn).
 */
export function splitSections(transcript: string): {
  prepared: string;
  qa: string;
} {
  const markers = [
    /\bquestion[-\s]and[-\s]answer\b/i,
    /\bwe('| wi)ll (now )?take (your )?questions\b/i,
    /\bopen (it|the (call|line)) up for questions\b/i,
    /\bour first question comes\b/i,
    /\n\s*ANALYST\b/i,
    /\bQ&A\b/,
  ];

  let idx = -1;
  for (const m of markers) {
    const found = transcript.search(m);
    if (found !== -1 && (idx === -1 || found < idx)) idx = found;
  }

  if (idx === -1) {
    // No detectable Q&A boundary — treat the whole thing as prepared.
    return { prepared: transcript, qa: "" };
  }
  return {
    prepared: transcript.slice(0, idx),
    qa: transcript.slice(idx),
  };
}

export interface HedgingFeature {
  prepared_density: number;
  qa_density: number;
  prepared_count: number;
  qa_count: number;
  prepared_words: number;
  qa_words: number;
  top_terms: { term: string; count: number }[];
}

/** Full deterministic hedging feature for a transcript. */
export function analyzeHedging(transcript: string): HedgingFeature {
  const { prepared, qa } = splitSections(transcript);
  const p = countHedges(prepared);
  const q = countHedges(qa);

  const merged = new Map<string, number>();
  for (const { term, count } of [...p.matches, ...q.matches]) {
    merged.set(term, (merged.get(term) ?? 0) + count);
  }
  const top_terms = [...merged.entries()]
    .map(([term, count]) => ({ term, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    prepared_density: Math.round(p.density * 10) / 10,
    qa_density: Math.round(q.density * 10) / 10,
    prepared_count: p.count,
    qa_count: q.count,
    prepared_words: p.words,
    qa_words: q.words,
    top_terms,
  };
}
