import { Reveal } from "./Reveal";
import { LayersIcon, ScaleIcon, DeltaIcon } from "./icons";

const PANELS = [
  {
    n: "01",
    icon: LayersIcon,
    title: "Deterministic feature layer",
    body: "Hedge language, section splits, and word-level counts are computed in code, not inferred. Whole-word matching, a 3-token negation window, and density normalized per 1,000 words make the numbers reproducible and identical on every run.",
    tags: ["regex + tokenizer", "no model", "reproducible"],
  },
  {
    n: "02",
    icon: ScaleIcon,
    title: "Evidence-grounded LLM judgment",
    body: "A single temperature-0 call scores sentiment, guidance, capex tone, and Q&A defensiveness against a fixed rubric. Every field must cite a verbatim quote — the prompt rejects unsupported claims, so output is auditable, not vibes.",
    tags: ["temperature 0", "fixed rubric", "quote-or-null"],
  },
  {
    n: "03",
    icon: DeltaIcon,
    title: "QoQ delta & signal layer",
    body: "Features fold into a weighted composite (0–100) banded into constructive / neutral / deteriorating, then diffed against the prior quarter. The driver list exposes the largest signed contributors so the score is never a black box.",
    tags: ["weighted roll-up", "banded label", "explainable"],
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="border-y border-line bg-ink-900/40 scroll-mt-16">
      <div className="shell py-20 sm:py-24">
        <Reveal>
          <div className="mb-2 flex items-center gap-3">
            <span className="eyebrow">03 · How it works</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <h2 className="max-w-2xl text-balance text-3xl font-semibold tracking-tightest text-bone-100 sm:text-4xl">
            Deterministic where it can be, judged where it must be.
          </h2>
          <p className="mt-3 max-w-2xl text-bone-400">
            The pipeline separates what should be computed from what needs
            judgment — and keeps the judgment honest by forcing it to cite the
            transcript.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {PANELS.map((p, i) => (
            <Reveal key={p.n} delay={i * 90}>
              <div className="panel group h-full p-6 transition-colors duration-300 hover:border-bone-600">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-ink-850 text-accent">
                    <p.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-2xs tracking-widest text-bone-500">
                    {p.n}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-bone-100">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-bone-400">
                  {p.body}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
