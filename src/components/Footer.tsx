import { SITE } from "../lib/site";
import { LinkedInIcon, GitHubIcon, DocIcon, MailIcon } from "./icons";

export function Footer() {
  return (
    <footer className="border-t border-line bg-ink-950">
      <div className="shell py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="font-mono text-lg font-semibold text-bone-100">
              call<span className="text-accent">signal</span>
            </div>
            <p className="mt-2 max-w-sm text-sm text-bone-400">
              {SITE.tagline} A portfolio project demonstrating evidence-grounded
              NLP feature extraction on earnings calls.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <FootLink href={SITE.links.linkedin} label="LinkedIn">
                <LinkedInIcon className="h-4 w-4" />
              </FootLink>
              <FootLink href={SITE.links.github} label="GitHub">
                <GitHubIcon className="h-4 w-4" />
              </FootLink>
              <FootLink href={SITE.links.resume} label="Résumé">
                <DocIcon className="h-4 w-4" />
              </FootLink>
              <FootLink href={`mailto:${SITE.email}`} label="Email">
                <MailIcon className="h-4 w-4" />
              </FootLink>
            </div>
          </div>

          <div className="text-sm sm:text-right">
            <div className="font-mono text-2xs uppercase tracking-wider text-bone-500">
              Built by
            </div>
            <div className="mt-1 font-medium text-bone-100">{SITE.builder}</div>
            <a
              href="#demo"
              className="mt-3 inline-block text-sm text-accent hover:text-accent-glow"
            >
              Back to the demo ↑
            </a>
          </div>
        </div>

        <div className="mt-10 rounded-lg border border-line bg-ink-900/60 px-4 py-3">
          <p className="text-xs leading-relaxed text-bone-400">
            <span className="font-mono uppercase tracking-wider text-bone-300">
              Disclaimer ·{" "}
            </span>
            callsignal is a research and educational demonstration of NLP feature
            extraction. It is{" "}
            <span className="text-bone-200">not investment advice</span> and{" "}
            <span className="text-bone-200">
              not a recommendation on any security
            </span>
            . The sample analyses cover real, public earnings calls (NVDA, TSLA,
            NFLX); quotes are reproduced verbatim from public transcripts under
            fair use for commentary and analysis. The scoring is automated and
            illustrative, may contain errors, and is not affiliated with or
            endorsed by any company shown.
          </p>
        </div>

        <p className="mt-6 font-mono text-2xs text-bone-600">
          © {new Date().getFullYear()} {SITE.builder} · callsignal v0.3 · no
          analytics · no cookies · static build
        </p>
      </div>
    </footer>
  );
}

function FootLink({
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
      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-ink-850 text-bone-400 transition-colors hover:border-accent/50 hover:text-accent"
    >
      {children}
    </a>
  );
}
