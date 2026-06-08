# callsignal

**Auditable buy-side signals from earnings calls.**

callsignal is an evidence-grounded NLP pipeline that turns an earnings-call
transcript into a single, explainable buy-side signal (0–100, banded
`constructive` / `neutral` / `deteriorating`). Every judgment field is backed by
a verbatim quote from the transcript, so the output is auditable rather than a
black box.

This repository is the **portfolio site** for the project: a polished, fully
static React app that renders three precomputed sample analyses and — optionally
— runs the real pipeline live in your browser against your own Anthropic key.

```bash
npm install
npm run dev      # http://localhost:5173 — renders fully with no key, no network
npm run build    # static output to dist/
npm run preview  # serve the production build locally
```

The default experience makes **zero external API calls**. Hosting and default
usage cost nothing.

---

## What it shows

1. **Hero** — the constructive sample's signal rendered live on load (score dial
   with count-up, status, drivers), plus builder credit and links.
2. **Interactive demo** (the centerpiece) — a three-way selector across
   precomputed sample calls that switches instantly. For each call it renders the
   signal block and a full feature grid: sentiment, tone breakdown, hedge density
   (prepared vs. Q&A), guidance direction with extracted detail, capex tone, Q&A
   defensiveness with example deflections, the three cautious phrases, QoQ deltas,
   and the narrative-shift sentence. **Every quote sits behind an Evidence toggle
   that expands inline.**
3. **How it works** — three panels on the engineering design.
4. **Optional live mode** — paste a transcript and your own Anthropic key to run
   the pipeline for real (visitor-paid, never required).
5. **Footer** — builder credit and an always-visible disclaimer.

---

## Architecture

The pipeline deliberately separates what should be *computed* from what needs
*judgment*:

### 1. Deterministic feature layer — [`src/lib/hedging.ts`](src/lib/hedging.ts)

Hedge-language detection is done in code, not by a model, so it is exactly
reproducible:

- **whole-word, case-insensitive** matching (single words and multi-word phrases)
- a **3-token negation window** — a preceding negator cancels a hedge
  (`"no uncertainty"`, `"not difficult to say"`)
- longest-phrase-wins to avoid double-counting overlaps
- density **normalized per 1,000 words**
- **prepared remarks vs. Q&A** counted separately, split on the first detected
  Q&A boundary

This is the same logic the offline pipeline uses and the same code that runs
in-browser for live mode.

### 2. Evidence-grounded LLM judgment — [`src/lib/anthropic.ts`](src/lib/anthropic.ts)

A single **temperature-0** call scores the judgment fields (sentiment, guidance,
capex tone, Q&A defensiveness, drivers, narrative shift) against a fixed rubric.
The system prompt **requires a verbatim quote for every field** and instructs the
model to abstain rather than fabricate. Invalid JSON is retried once with an
assistant-prefill nudge.

### 3. QoQ delta & signal layer

Features fold into a weighted composite, banded into the three labels, and diffed
against the prior quarter. The driver list surfaces the largest signed
contributors so the score is explainable.

### Schema

The full analysis schema is in [`src/lib/schema.ts`](src/lib/schema.ts). The
three precomputed analyses conform to it exactly:
[`public/samples/`](public/samples).

---

## Data (real, public earnings calls)

The three samples are callsignal analyses of **real, recent earnings calls**.
Every quote is reproduced **verbatim** from the public transcript and attributed
to the actual speaker. The financial figures are from each company's reported
results.

| File | Company | Quarter | Signal |
| --- | --- | --- | --- |
| `nvda.json` | NVIDIA (NVDA) | Q1 FY2027 — May 20, 2026 | Constructive (86) — guide raised to $91B, demand "parabolic", China the one hedge |
| `nflx.json` | Netflix (NFLX) | Q1 2026 — Apr 16, 2026 | Constructive (72) — +16% revenue, margin expanding, ads scaling, guide reaffirmed |
| `tsla.json` | Tesla (TSLA) | Q1 2026 — Apr 22, 2026 | Neutral (51) — margin rebound vs. delivery miss, capex >$25B, negative FCF ahead |

The committed transcripts in
[`public/samples/transcripts/`](public/samples/transcripts) are **representative
verbatim excerpts** of each call (prepared remarks + Q&A), used so the
deterministic hedge counter produces real, reproducible numbers from the
committed files — not the full copyrighted transcripts.

**Sources:** NVIDIA Q1 FY2027 and Tesla / Netflix Q1 2026 transcripts (The
Motley Fool, Insider Monkey) and each company's reported results / SEC 8-K
filings. The hedge densities shown were computed in-browser by the deterministic
counter ([`src/lib/hedging.ts`](src/lib/hedging.ts)) over the committed excerpts.

> **Fair use & accuracy.** Short verbatim quotes from public earnings calls are
> reproduced for commentary, research, and education — standard practice in
> equity research. The scoring (composite, drivers, labels) is an automated,
> rubric-based judgment and is **illustrative**: it may contain errors and is not
> affiliated with or endorsed by any company shown. See the in-app disclaimer.

**Regenerating / running on other calls:** open the **live mode** panel, click
`load nvda` / `load tsla` / `load nflx` to load a committed excerpt (or paste any
transcript), add your Anthropic key, and run — it reproduces the judgment fields
and recomputes hedging in-browser with the same rules.

> The sample JSON is imported directly into the bundle (see
> [`src/lib/samples.ts`](src/lib/samples.ts)), which is why first paint needs no
> network request. The same files are also served from `public/samples/` as the
> canonical, committed artifacts.

---

## Live mode & your API key

Live mode calls `api.anthropic.com` **directly from your browser** using the
`anthropic-dangerous-direct-browser-access: true` header.

- Your key is held in **React state only**. It is **never** written to
  `localStorage`, never logged, and never sent anywhere except Anthropic.
- The call is **billed to the visitor**, never to the site owner.
- Errors (bad key → `401/403`, rate limit → `429`, invalid JSON → one retry) are
  surfaced readably.
- Default model: `claude-sonnet-4-6`, temperature 0 (configurable in
  [`src/lib/anthropic.ts`](src/lib/anthropic.ts)).

This is the **only** part of the app that touches the network, and it is entirely
optional.

---

## Make it yours

Edit [`src/lib/site.ts`](src/lib/site.ts) and replace the placeholder builder
name and LinkedIn / GitHub / résumé URLs.

---

## Deploy (free on all four hosts)

`npm run build` produces a self-contained static `dist/`. The Vite `base` is
`./` (relative), so the build works at a domain root or a subpath without
changes.

### Vercel
- Import the repo. Vercel auto-detects Vite from [`vercel.json`](vercel.json).
- Build command `npm run build`, output directory `dist`. Deploy.
- Or CLI: `npm i -g vercel && vercel --prod`.

### Cloudflare Pages
- Create a Pages project from the repo.
- Framework preset **Vite**, build command `npm run build`, output directory
  `dist`. Deploy.

### GitHub Pages
- A workflow is included at
  [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).
- In repo **Settings → Pages**, set **Source: GitHub Actions**. Push to `main`.
- The relative `base` and the committed `public/.nojekyll` make project-subpath
  hosting (`user.github.io/callsignal/`) work out of the box.

### Hugging Face Spaces (static)
Static Spaces serve files from the repo root and do not run a build step, so
build locally and push the output:

```bash
npm run build
# create a Space with SDK = Static, then:
cd dist
git init && git remote add space https://huggingface.co/spaces/<you>/callsignal
git add -A && git commit -m "callsignal static build"
git push --force space main
```

Add a `README.md` at the Space root with the static-SDK frontmatter:

```yaml
---
title: callsignal
sdk: static
app_file: index.html
pinned: false
---
```

---

## Assumptions made

Delivered in one pass; the following reasonable assumptions are recorded here:

- **Builder identity is a placeholder.** Name and links in `src/lib/site.ts` are
  `Your Name` / `your-handle` and must be replaced.
- **Sample data is from real public earnings calls** (NVDA, TSLA, NFLX) with
  verbatim quotes; the composite scores, drivers, and labels are an automated
  rubric-based judgment and are illustrative, not a published company metric. The
  `9.2 /1k` sector hedge baseline is an illustrative reference line.
- **The offline pipeline that generated the JSON is not vendored here.** This
  repo is the presentation site; the deterministic hedge layer is included and
  runnable (it powers live mode), and live mode reproduces the judgment half.
- **Live model is `claude-sonnet-4-6`** as a sensible cost/quality default for a
  visitor-paid call; change the constant to use another current model.
- **Composite weighting** shown via driver contributions is illustrative of the
  roll-up; the exact weights are a product decision, not a published constant.
- **No analytics, cookies, or tracking** of any kind are included.
- Tooling: **Vite + React + TypeScript + Tailwind v3**, Node ≥ 18.

---

## Disclaimer

callsignal is a research and educational demonstration of NLP feature
extraction. It is **not investment advice** and **not a recommendation on any
security**. All companies, tickers, people, and transcripts are synthetic.
