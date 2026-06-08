import { useEffect, useState } from "react";
import { SITE } from "../lib/site";

const LINKS = [
  { href: "#demo", label: "Demo" },
  { href: "#how", label: "How it works" },
  { href: "#live", label: "Live mode" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "border-b border-line bg-ink-950/80 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <div className="shell flex h-14 items-center justify-between">
        <a href="#top" className="flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="h-6 w-6">
            <rect width="32" height="32" rx="7" className="fill-ink-850" />
            <path
              d="M6 21 L12 13 L17 18 L26 8"
              fill="none"
              stroke="#5b9dff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="26" cy="8" r="2.6" fill="#3ecf8e" />
          </svg>
          <span className="font-mono text-sm font-semibold text-bone-100">
            call<span className="text-accent">signal</span>
          </span>
        </a>

        <div className="hidden items-center gap-1 sm:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-1.5 text-sm text-bone-400 transition-colors hover:text-bone-100"
            >
              {l.label}
            </a>
          ))}
          <a
            href={SITE.links.github}
            target="_blank"
            rel="noreferrer"
            className="ml-2 rounded-md border border-line bg-ink-850 px-3 py-1.5 text-sm text-bone-200 transition-colors hover:border-accent/50 hover:text-accent"
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}
