import { useState } from "react";
import type { Evidence as EvidenceType } from "../lib/schema";

function SectionTag({ section }: { section: "prepared" | "qa" }) {
  return (
    <span className="font-mono text-2xs uppercase tracking-wider text-bone-400">
      {section === "prepared" ? "Prepared" : "Q&A"}
    </span>
  );
}

/**
 * The credibility layer. A compact toggle that expands inline to reveal the
 * verbatim quote(s), speaker, section, and why-it-matters context.
 */
export function EvidenceToggle({
  items,
  count,
}: {
  items: EvidenceType[];
  count?: number;
}) {
  const [open, setOpen] = useState(false);
  const n = count ?? items.length;

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="group inline-flex items-center gap-2 rounded-md border border-line bg-ink-850 px-2.5 py-1.5
          font-mono text-2xs uppercase tracking-wider text-bone-300 transition-colors
          hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        <svg
          viewBox="0 0 16 16"
          className={`h-3 w-3 text-accent transition-transform duration-300 ${open ? "rotate-90" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Evidence
        <span className="text-bone-500">·</span>
        <span className="text-bone-400">{n} {n === 1 ? "quote" : "quotes"}</span>
      </button>

      {open && (
        <ul className="mt-2 space-y-2 animate-expand-in">
          {items.map((ev, i) => (
            <li
              key={i}
              className="panel-inset border-l-2 border-l-accent/60 px-4 py-3"
            >
              <p className="text-sm leading-relaxed text-bone-100">
                <span className="mr-1 select-none text-accent/70">“</span>
                {ev.quote}
                <span className="ml-0.5 select-none text-accent/70">”</span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-mono text-2xs text-bone-300">
                  {ev.speaker}
                </span>
                <SectionTag section={ev.section} />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-bone-400">
                {ev.context}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
