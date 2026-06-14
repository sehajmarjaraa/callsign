import { SAMPLES } from "../lib/samples";
import { SITE } from "../lib/site";
import { scoreHex, statusOf } from "../lib/status";
import { pct } from "../lib/format";
import { ScoreDial, StatusBadge } from "./ui";
import { LinkedInIcon, GitHubIcon, DocIcon, MailIcon, ArrowDownIcon } from "./icons";

function HeroReadout() {
  const a = SAMPLES.nvda;
  const hex = scoreHex(a.signal.composite_score);
  return (
    <div className="panel relative overflow-hidden p-6">
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-20 blur-3xl"
        style={{ background: hex }}
      />
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-good" />
            <span className="font-mono text-2xs uppercase tracking-[0.2em] text-bone-400">
              Live readout
            </span>
          </div>
          <span className="font-mono text-2xs text-bone-500">
            {a.meta.ticker} · {a.meta.quarter}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-5">
          <div className="shrink-0">
            <ScoreDial score={a.signal.composite_score} hex={hex} size={132} />
          </div>
          <div className="min-w-0 flex-1">
            <StatusBadge label={a.signal.label} />
            <div className="mt-3 space-y-2">
              {a.signal.drivers.slice(0, 3).map((d, i) => (
                <div key={i} className="flex min-w-0 items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-good/70" />
                  <span className="truncate text-xs text-bone-300">
                    {d.title}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4 font-mono text-2xs text-bone-500">
              <span>conf {pct(a.signal.confidence)}</span>
              <span>·</span>
              <span>hedge {a.hedging.qa_density.toFixed(1)}/1k</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4">
          <MiniStat label="Guidance" value={a.guidance.direction} tone="good" />
          <MiniStat
            label="Defensiveness"
            value={a.qa_defensiveness.score.toFixed(2)}
            tone="good"
          />
          <MiniStat
            label="Sentiment"
            value={`+${a.sentiment.score.toFixed(2)}`}
            tone="good"
          />
        </div>
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "good" | "warn" | "bad";
}) {
  const color =
    tone === "good" ? "text-good" : tone === "warn" ? "text-warn" : "text-bad";
  return (
    <div className="panel-inset min-w-0 px-3 py-2">
      <div className="truncate font-mono text-2xs uppercase tracking-wider text-bone-500">
        {label}
      </div>
      <div className={`mt-0.5 truncate font-mono text-sm font-semibold capitalize tabular-nums ${color}`}>
        {value}
      </div>
    </div>
  );
}

export function Hero() {
  const s = statusOf("constructive");
  return (
    <header className="relative overflow-hidden">
      {/* backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
      <div
        className="pointer-events-none absolute left-1/2 top-[-10%] h-[420px] w-[820px] -translate-x-1/2 rounded-full opacity-[0.12] blur-[100px]"
        style={{ background: "radial-gradient(circle, #5b9dff, transparent 70%)" }}
      />

      <div className="shell relative grid grid-cols-1 items-center gap-12 pb-16 pt-24 sm:pt-28 lg:grid-cols-[1.05fr,0.95fr] lg:pb-24 lg:pt-32">
        <div className="animate-fade-rise">
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="chip border-accent/30 text-accent">
              <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
              NLP signal pipeline
            </span>
            <span className="chip">evidence-grounded</span>
            <span className="chip">temperature 0</span>
          </div>

          <h1 className="text-balance text-5xl font-bold leading-[1.04] tracking-tightest text-bone-100 sm:text-6xl">
            call<span className="text-accent">signal</span>
          </h1>
          <p className="mt-5 max-w-xl text-balance text-lg leading-relaxed text-bone-300 sm:text-xl">
            Turns an earnings call transcript into an{" "}
            <span className="text-bone-100">auditable buy-side signal</span> —
            deterministic features, temperature-0 LLM judgment, and a verbatim
            quote behind every claim.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#demo" className="btn-primary">
              See the demo
              <ArrowDownIcon className="h-4 w-4" />
            </a>
            <a href="#how" className="btn-ghost">
              How it works
            </a>
          </div>

          <div className="mt-9 border-t border-line pt-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-sm text-bone-400">
                Built by{" "}
                <span className="font-medium text-bone-100">{SITE.builder}</span>
              </span>
              <div className="flex items-center gap-2">
                <BuilderLink href={SITE.links.linkedin} label="LinkedIn">
                  <LinkedInIcon className="h-4 w-4" />
                </BuilderLink>
                <BuilderLink href={SITE.links.github} label="GitHub">
                  <GitHubIcon className="h-4 w-4" />
                </BuilderLink>
                <BuilderLink href={SITE.links.resume} label="Résumé">
                  <DocIcon className="h-4 w-4" />
                </BuilderLink>
                <BuilderLink href={`mailto:${SITE.email}`} label="Email">
                  <MailIcon className="h-4 w-4" />
                </BuilderLink>
              </div>
            </div>
          </div>
        </div>

        <div
          className="animate-fade-rise"
          style={{ animationDelay: "140ms" }}
        >
          <HeroReadout />
        </div>
      </div>
    </header>
  );
}

function BuilderLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-ink-850 px-2.5 py-1.5 text-xs text-bone-300 transition-colors hover:border-accent/50 hover:text-accent"
    >
      {children}
      <span>{label}</span>
    </a>
  );
}
