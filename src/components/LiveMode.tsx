import { useState } from "react";
import { runLiveAnalysis, LiveError, DEFAULT_MODEL } from "../lib/anthropic";
import type { LiveAnalysis } from "../lib/anthropic";
import type { Analysis, SampleId } from "../lib/schema";
import { SAMPLE_ORDER } from "../lib/samples";
import { Reveal } from "./Reveal";
import { SignalBlock } from "./SignalBlock";
import { FeatureGrid } from "./FeatureGrid";
import { KeyIcon } from "./icons";

// Adapt the live result into the Analysis shape the renderers expect. QoQ is
// empty because a single transcript has no prior quarter to diff against.
function toAnalysis(live: LiveAnalysis): Analysis {
  return {
    meta: {
      ticker: "LIVE",
      company: "Your transcript",
      sector: "—",
      quarter: "—",
      archetype: "Live",
      one_liner: "Computed in your browser with your key.",
      generated_by: `callsignal live · ${live.model} · temperature 0`,
    },
    signal: live.signal,
    sentiment: live.sentiment,
    tone: live.tone,
    hedging: { ...live.hedging, note: "Computed in-browser by the deterministic hedge counter (same rules as the offline pipeline)." },
    guidance: live.guidance,
    capex: live.capex,
    qa_defensiveness: live.qa_defensiveness,
    cautious_phrases: live.cautious_phrases,
    qoq_deltas: [],
    narrative_shift: live.narrative_shift,
  };
}

const TX_BASE = `${import.meta.env.BASE_URL}samples/transcripts/`;

export function LiveMode() {
  const [apiKey, setApiKey] = useState("");
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<Analysis | null>(null);

  const canRun = apiKey.trim().length > 10 && transcript.trim().length > 200 && status !== "running";

  async function loadSample(id: SampleId) {
    try {
      const res = await fetch(`${TX_BASE}${id}.txt`);
      setTranscript(await res.text());
    } catch {
      setError("Could not load the sample transcript file.");
    }
  }

  async function run() {
    setStatus("running");
    setError("");
    setResult(null);
    try {
      const live = await runLiveAnalysis({ apiKey: apiKey.trim(), transcript });
      setResult(toAnalysis(live));
      setStatus("done");
    } catch (e) {
      const msg =
        e instanceof LiveError
          ? e.message
          : "Unexpected error. See the browser console for details.";
      setError(msg);
      setStatus("error");
    }
  }

  return (
    <section id="live" className="scroll-mt-16 border-t border-dashed border-accent/30 bg-ink-900/30">
      <div className="shell py-20 sm:py-24">
        <Reveal>
          <div className="mb-2 flex items-center gap-3">
            <span className="eyebrow text-accent">04 · Optional live mode</span>
            <span className="h-px flex-1 bg-gradient-to-r from-accent/40 to-line" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-balance text-3xl font-semibold tracking-tightest text-bone-100 sm:text-4xl">
              Run it on your own key
            </h2>
            <span className="chip border-accent/40 text-accent">visitor-paid · optional</span>
          </div>
          <p className="mt-3 max-w-2xl text-bone-400">
            Everything above runs with no key and no network. This panel is the
            exception: paste a transcript and your own Anthropic key to run the
            real pipeline live. The deterministic hedge counter runs in your
            browser; one temperature-0 call handles the judgment.
          </p>
        </Reveal>

        <Reveal delay={80} className="mt-8">
          <div className="panel border-accent/25 p-5 sm:p-6">
            {/* privacy notice */}
            <div className="mb-5 flex items-start gap-3 rounded-lg border border-accent/20 bg-signal-dim/20 px-4 py-3">
              <KeyIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <p className="text-xs leading-relaxed text-bone-300">
                Your key lives in React state only — it is{" "}
                <span className="text-bone-100">never written to localStorage</span>,
                logged, or sent anywhere except directly to{" "}
                <span className="font-mono text-accent">api.anthropic.com</span>{" "}
                via{" "}
                <span className="font-mono">anthropic-dangerous-direct-browser-access</span>.
                This call is billed to you, never to the site owner. Model:{" "}
                <span className="font-mono text-bone-200">{DEFAULT_MODEL}</span>, temperature 0.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr,1.4fr]">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-2xs uppercase tracking-wider text-bone-400">
                    Anthropic API key
                  </label>
                  <input
                    type="password"
                    autoComplete="off"
                    spellCheck={false}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-ant-…"
                    className="w-full rounded-lg border border-line bg-ink-850 px-3 py-2.5 font-mono text-sm text-bone-100 placeholder:text-bone-600 focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/30"
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="font-mono text-2xs uppercase tracking-wider text-bone-400">
                      Transcript
                    </label>
                    <div className="flex gap-1.5">
                      {SAMPLE_ORDER.map((id) => (
                        <button
                          key={id}
                          onClick={() => loadSample(id)}
                          className="rounded border border-line bg-ink-850 px-2 py-0.5 font-mono text-2xs text-bone-400 transition-colors hover:border-accent/50 hover:text-accent"
                        >
                          load {id.slice(0, 4)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    rows={9}
                    placeholder="Paste an earnings call transcript (prepared remarks + Q&A)…"
                    className="w-full resize-y rounded-lg border border-line bg-ink-850 px-3 py-2.5 text-sm leading-relaxed text-bone-200 placeholder:text-bone-600 focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/30"
                  />
                  <div className="mt-1 text-right font-mono text-2xs text-bone-500">
                    {transcript.trim() ? transcript.trim().split(/\s+/).length.toLocaleString() : 0} words
                  </div>
                </div>
                <button
                  onClick={run}
                  disabled={!canRun}
                  className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none"
                >
                  {status === "running" ? "Analyzing…" : "Run callsignal"}
                </button>
                {status === "error" && (
                  <div className="rounded-lg border border-bad/40 bg-bad-bg px-3 py-2.5 text-sm text-bad-soft">
                    {error}
                  </div>
                )}
              </div>

              <div className="min-h-[220px] rounded-lg border border-line bg-ink-950/40 p-4">
                {status === "idle" && (
                  <Placeholder text="Output appears here. Load a sample transcript above to try it instantly, or paste your own." />
                )}
                {status === "running" && (
                  <Placeholder text="Computing hedge density in-browser and sending one temperature-0 judgment call…" pulse />
                )}
                {status === "error" && (
                  <Placeholder text="The run did not complete. Adjust the input above and try again." />
                )}
                {status === "done" && result && (
                  <div className="space-y-4 animate-fade-rise">
                    <SignalBlock signal={result.signal} depKey="live" />
                    <FeatureGrid a={result} />
                    <p className="font-mono text-2xs text-bone-500">
                      {result.meta.generated_by}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Placeholder({ text, pulse }: { text: string; pulse?: boolean }) {
  return (
    <div className="flex h-full min-h-[200px] items-center justify-center">
      <p className={`max-w-xs text-center text-sm text-bone-500 ${pulse ? "animate-pulse" : ""}`}>
        {text}
      </p>
    </div>
  );
}
