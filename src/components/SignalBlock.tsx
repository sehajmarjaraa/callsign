import type { Signal } from "../lib/schema";
import { statusOf, scoreHex } from "../lib/status";
import { signed, pct } from "../lib/format";
import { ScoreDial, StatusBadge } from "./ui";

/**
 * The signal readout: status label, composite score with count-up, confidence,
 * and the top three drivers with their signed contributions.
 */
export function SignalBlock({
  signal,
  depKey,
}: {
  signal: Signal;
  depKey: string;
}) {
  const hex = scoreHex(signal.composite_score);
  const s = statusOf(signal.label);

  return (
    <div className="panel relative overflow-hidden p-6 sm:p-7">
      {/* faint status wash */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-20 blur-3xl"
        style={{ background: hex }}
      />
      <div className="relative grid grid-cols-1 gap-7 sm:grid-cols-[auto,1fr] sm:items-center">
        <div className="flex flex-col items-center gap-4 sm:items-start">
          <ScoreDial score={signal.composite_score} hex={hex} deps={[depKey]} />
          <div className="flex items-center gap-3">
            <StatusBadge label={signal.label} />
            <span className="font-mono text-2xs uppercase tracking-wider text-bone-400">
              conf {pct(signal.confidence)}
            </span>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="font-mono text-2xs uppercase tracking-[0.2em] text-bone-400">
              Top drivers
            </h3>
            <span className="font-mono text-2xs text-bone-500">
              contribution · pts
            </span>
          </div>
          <ul className="space-y-2.5">
            {signal.drivers.map((d, i) => {
              const pos = d.contribution >= 0;
              return (
                <li
                  key={i}
                  className="panel-inset flex items-start gap-3 px-4 py-3"
                >
                  <span
                    className={`mt-0.5 inline-flex h-6 min-w-[3rem] items-center justify-center rounded-md px-2 font-mono text-xs font-semibold tabular-nums ${
                      pos
                        ? "bg-good-bg text-good"
                        : "bg-bad-bg text-bad"
                    }`}
                  >
                    {signed(d.contribution)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-bone-100">
                      {d.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-bone-400">
                      {d.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className={`mt-3 text-2xs ${s.text}`}>
            Composite is a weighted roll-up of the feature layer below; drivers
            shown are the largest signed contributors.
          </p>
        </div>
      </div>
    </div>
  );
}
