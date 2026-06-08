import type { Analysis } from "../lib/schema";
import { signed, pct, arrow } from "../lib/format";
import { EvidenceToggle } from "./Evidence";
import { FeatureHead, Metric, ToneBar } from "./ui";

const SECTOR_BASELINE = 9.2; // Q&A hedge density, illustrative peer baseline.

function Panel({
  children,
  className = "",
  span = "",
}: {
  children: React.ReactNode;
  className?: string;
  span?: string;
}) {
  return (
    <div className={`panel p-5 ${span} ${className}`}>{children}</div>
  );
}

/* ---- Sentiment ---- */
function SentimentCard({ a }: { a: Analysis }) {
  const s = a.sentiment;
  const pos = s.score >= 0;
  return (
    <Panel span="lg:col-span-2">
      <FeatureHead title="Sentiment" tag={s.label} />
      <div className="flex items-end gap-4">
        <div
          className={`font-mono text-3xl font-semibold tabular-nums ${pos ? "text-good" : "text-bad"}`}
        >
          {signed(s.score, 2)}
        </div>
        <div className="mb-1 flex-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-ink-800">
            <div
              className={`h-full rounded-full ${pos ? "bg-good" : "bg-bad"}`}
              style={{ width: `${(Math.abs(s.score) / 1) * 100}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-2xs text-bone-500">
            <span>-1.00</span>
            <span>0</span>
            <span>+1.00</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-bone-300">{s.summary}</p>
      <EvidenceToggle items={s.evidence} />
    </Panel>
  );
}

/* ---- Tone ---- */
function ToneCard({ a }: { a: Analysis }) {
  return (
    <Panel>
      <FeatureHead title="Tone breakdown" />
      <div className="mt-1">
        <ToneBar
          constructive={a.tone.constructive}
          neutral={a.tone.neutral}
          cautious={a.tone.cautious}
        />
      </div>
      <p className="mt-4 text-xs leading-relaxed text-bone-400">{a.tone.note}</p>
    </Panel>
  );
}

/* ---- Hedge density (deterministic) ---- */
function HedgeCard({ a }: { a: Analysis }) {
  const h = a.hedging;
  const max = Math.max(h.prepared_density, h.qa_density, SECTOR_BASELINE) * 1.1;
  const bar = (v: number) => `${Math.min(100, (v / max) * 100)}%`;
  const rows = [
    { label: "Prepared", v: h.prepared_density, n: h.prepared_count, w: h.prepared_words, c: "#5b9dff" },
    { label: "Q&A", v: h.qa_density, n: h.qa_count, w: h.qa_words, c: "#7fb4ff" },
  ];
  return (
    <Panel span="lg:col-span-2">
      <FeatureHead title="Hedge density" tag="deterministic" />
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-xs text-bone-300">{r.label}</span>
              <span className="font-mono text-xs tabular-nums text-bone-100">
                {r.v.toFixed(1)}
                <span className="text-bone-500"> /1k</span>
                <span className="ml-2 text-bone-500">
                  {r.n} hits · {r.w.toLocaleString()} w
                </span>
              </span>
            </div>
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-ink-800">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: bar(r.v), background: r.c }}
              />
              {/* sector baseline marker */}
              <div
                className="absolute top-0 h-full w-px bg-bone-300/70"
                style={{ left: bar(SECTOR_BASELINE) }}
                title={`Sector baseline ${SECTOR_BASELINE}/1k`}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="font-mono text-2xs text-bone-500">
          ┊ sector baseline {SECTOR_BASELINE}/1k
        </span>
        <div className="flex flex-wrap gap-1.5">
          {h.top_terms.slice(0, 4).map((t) => (
            <span key={t.term} className="chip">
              {t.term} <span className="text-bone-500">×{t.count}</span>
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-bone-400">{h.note}</p>
    </Panel>
  );
}

/* ---- Guidance ---- */
function GuidanceCard({ a }: { a: Analysis }) {
  const g = a.guidance;
  const dirColor =
    g.direction === "raised"
      ? "text-good"
      : g.direction === "lowered" || g.direction === "withdrawn"
        ? "text-bad"
        : "text-warn";
  return (
    <Panel>
      <FeatureHead title="Guidance" />
      <div className={`font-mono text-xl font-semibold uppercase tracking-wide ${dirColor}`}>
        {g.direction}
      </div>
      <div className="mt-3 space-y-2 font-mono text-xs">
        <Row k="Metric" v={g.metric} />
        <Row k="Prior" v={g.prior} mute />
        <Row k="Updated" v={g.updated} strong />
        <Row k="Δ" v={g.magnitude} />
      </div>
      <EvidenceToggle items={g.evidence} />
    </Panel>
  );
}

function Row({
  k,
  v,
  mute,
  strong,
}: {
  k: string;
  v: string;
  mute?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line/50 pb-1.5">
      <span className="shrink-0 uppercase tracking-wider text-bone-500">{k}</span>
      <span
        className={`text-right tabular-nums ${strong ? "text-bone-100" : mute ? "text-bone-500 line-through decoration-bone-600" : "text-bone-200"}`}
      >
        {v}
      </span>
    </div>
  );
}

/* ---- Capex ---- */
function CapexCard({ a }: { a: Analysis }) {
  return (
    <Panel>
      <FeatureHead title="Capex tone" tag={a.capex.tone} />
      <p className="text-sm leading-relaxed text-bone-300">{a.capex.summary}</p>
      <EvidenceToggle items={a.capex.evidence} />
    </Panel>
  );
}

/* ---- Q&A defensiveness ---- */
function DefensivenessCard({ a }: { a: Analysis }) {
  const q = a.qa_defensiveness;
  return (
    <Panel span="lg:col-span-2">
      <FeatureHead title="Q&A defensiveness" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Metric
          label="Score"
          value={q.score.toFixed(2)}
          valueClass={q.score > 0.45 ? "text-bad" : q.score > 0.25 ? "text-warn" : "text-good"}
        />
        <Metric
          label="Non-answer"
          value={pct(q.non_answer_ratio)}
          valueClass={q.non_answer_ratio > 0.3 ? "text-bad" : "text-bone-100"}
        />
        <Metric label="Questions" value={q.analyst_questions} />
        <Metric label="Non-answers" value={q.non_answers} />
      </div>
      <div className="mt-4 space-y-2">
        <div className="font-mono text-2xs uppercase tracking-wider text-bone-400">
          Sample exchanges
        </div>
        {q.deflections.map((d, i) => (
          <details key={i} className="panel-inset group px-4 py-3">
            <summary className="flex cursor-pointer list-none items-start gap-2">
              <span
                className={`mt-0.5 rounded px-1.5 py-0.5 font-mono text-2xs uppercase tracking-wider ${
                  d.is_non_answer ? "bg-bad-bg text-bad" : "bg-good-bg text-good"
                }`}
              >
                {d.is_non_answer ? "Non-answer" : "Direct"}
              </span>
              <span className="text-sm text-bone-200">
                <span className="text-bone-400">Q:</span> {d.question}
              </span>
            </summary>
            <div className="mt-2 pl-1">
              <p className="text-sm leading-relaxed text-bone-100">
                <span className="text-bone-400">A:</span> {d.answer}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-bone-400">
                {d.assessment}
              </p>
            </div>
          </details>
        ))}
      </div>
    </Panel>
  );
}

/* ---- Cautious phrases ---- */
function CautiousCard({ a }: { a: Analysis }) {
  return (
    <Panel>
      <FeatureHead title="Cautious phrases" tag="top 3" />
      <ul className="space-y-2.5">
        {a.cautious_phrases.map((c, i) => (
          <li key={i} className="panel-inset border-l-2 border-l-warn/60 px-3 py-2.5">
            <p className="text-sm text-bone-100">“{c.phrase}”</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-2xs text-bone-300">{c.speaker}</span>
              <span className="font-mono text-2xs uppercase tracking-wider text-bone-500">
                {c.section === "prepared" ? "Prepared" : "Q&A"}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-bone-400">{c.context}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ---- QoQ deltas ---- */
function QoqCard({ a }: { a: Analysis }) {
  if (a.qoq_deltas.length === 0) {
    return (
      <Panel>
        <FeatureHead title="Period deltas" tag="vs. prior" />
        <p className="text-sm leading-relaxed text-bone-400">
          A single transcript has no prior quarter to diff against. QoQ deltas
          appear once a second call from the same issuer is scored.
        </p>
      </Panel>
    );
  }
  return (
    <Panel>
      <FeatureHead title="Period deltas" tag="vs. prior" />
      <table className="w-full">
        <tbody>
          {a.qoq_deltas.map((d, i) => {
            const good =
              d.direction === "flat"
                ? "text-bone-300"
                : (d.direction === "up") === d.higher_is_better
                  ? "text-good"
                  : "text-bad";
            return (
              <tr key={i} className="border-b border-line/50 last:border-0">
                <td className="py-2 text-xs text-bone-300">{d.metric}</td>
                <td className="py-2 text-right font-mono text-xs tabular-nums text-bone-500">
                  {d.prior}
                </td>
                <td className="py-2 pl-2 text-right font-mono text-xs tabular-nums text-bone-100">
                  {d.current}
                </td>
                <td className={`py-2 pl-3 text-right font-mono text-xs tabular-nums ${good}`}>
                  {arrow(d.direction)}{" "}
                  {typeof d.delta === "number" && d.delta !== 0
                    ? signed(d.delta, Math.abs(d.delta) < 1 ? 2 : 0)
                    : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Panel>
  );
}

/* ---- Narrative shift ---- */
function NarrativeCard({ a }: { a: Analysis }) {
  return (
    <Panel span="lg:col-span-2" className="border-accent/30 bg-gradient-to-br from-ink-900 to-signal-dim/30">
      <FeatureHead title="Narrative shift" tag="qoq framing" />
      <p className="text-base leading-relaxed text-bone-100">
        {a.narrative_shift}
      </p>
    </Panel>
  );
}

export function FeatureGrid({ a }: { a: Analysis }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SentimentCard a={a} />
      <ToneCard a={a} />
      <GuidanceCard a={a} />
      <HedgeCard a={a} />
      <DefensivenessCard a={a} />
      <CapexCard a={a} />
      <CautiousCard a={a} />
      <QoqCard a={a} />
      <NarrativeCard a={a} />
    </div>
  );
}
