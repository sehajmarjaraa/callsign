import { useState } from "react";
import type { SampleId } from "../lib/schema";
import { SAMPLES, SAMPLE_ORDER } from "../lib/samples";
import { statusOf } from "../lib/status";
import { Reveal } from "./Reveal";
import { SignalBlock } from "./SignalBlock";
import { FeatureGrid } from "./FeatureGrid";

function Selector({
  value,
  onChange,
}: {
  value: SampleId;
  onChange: (id: SampleId) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Sample earnings calls"
      className="grid grid-cols-1 gap-2 sm:grid-cols-3"
    >
      {SAMPLE_ORDER.map((id) => {
        const a = SAMPLES[id];
        const s = statusOf(a.signal.label);
        const active = id === value;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={`group relative overflow-hidden rounded-lg border px-4 py-3.5 text-left transition-all duration-200 ${
              active
                ? "border-accent/60 bg-ink-850 shadow-[0_0_0_1px_rgba(91,157,255,0.25),0_0_24px_-10px_rgba(91,157,255,0.6)]"
                : "border-line bg-ink-900/60 hover:border-bone-500"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-semibold tracking-wide text-bone-100">
                {a.meta.ticker}
              </span>
              <span className={`h-2 w-2 rounded-full ${s.dot}`} />
            </div>
            <div className="mt-1 truncate text-xs text-bone-400">
              {a.meta.company}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-mono text-2xs uppercase tracking-wider text-bone-500">
                {a.meta.archetype}
              </span>
              <span className={`font-mono text-sm font-semibold tabular-nums ${s.text}`}>
                {a.signal.composite_score}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function Demo() {
  const [active, setActive] = useState<SampleId>("nvda");
  const a = SAMPLES[active];

  return (
    <section id="demo" className="shell scroll-mt-20 py-20 sm:py-28">
      <Reveal>
        <div className="mb-2 flex items-center gap-3">
          <span className="eyebrow">02 · Interactive demo</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <h2 className="max-w-2xl text-balance text-3xl font-semibold tracking-tightest text-bone-100 sm:text-4xl">
          Three precomputed calls. Switch instantly. Every claim is auditable.
        </h2>
        <p className="mt-3 max-w-2xl text-bone-400">
          Each sample is a real, recent earnings call — NVIDIA, Tesla, and
          Netflix — scored by the full callsignal pipeline. Expand any{" "}
          <span className="text-accent">Evidence</span> toggle to see the
          verbatim quote behind the judgment.
        </p>
      </Reveal>

      <Reveal delay={80} className="mt-8">
        <Selector value={active} onChange={setActive} />
      </Reveal>

      {/* key forces a remount on switch so reveals + count-up re-trigger */}
      <div key={active} className="mt-6 space-y-4">
        <div className="animate-fade-rise">
          {/* Call header */}
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="font-mono text-xl font-semibold text-bone-100">
                  {a.meta.ticker}
                </h3>
                <span className="text-bone-500">·</span>
                <span className="text-bone-300">{a.meta.company}</span>
              </div>
              <p className="mt-1 text-sm text-bone-400">{a.meta.one_liner}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="chip">{a.meta.sector}</span>
              <span className="chip">{a.meta.quarter}</span>
            </div>
          </div>

          <SignalBlock signal={a.signal} depKey={active} />
        </div>

        <div className="animate-fade-rise" style={{ animationDelay: "120ms" }}>
          <FeatureGrid a={a} />
        </div>

        <p className="pt-2 font-mono text-2xs text-bone-500">
          {a.meta.generated_by}
        </p>
      </div>
    </section>
  );
}
