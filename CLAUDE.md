@AGENTS.md

# Portfolio — Claude working instructions

**Read this file, then `DEVLOG.md`, then `STABLE_LOGIC.md` before any change.**

---

## ShipLoop Protocol (applied to every session)

This project runs under ShipLoop v2.0. Every incoming message is silently
classified before responding:

| Class | Trigger | Action | Model |
|-------|---------|--------|-------|
| **Q** Quick question | "what", "explain", "how does", "why" | Answer directly | haiku |
| **B** Bug | "error", "crash", "doesn't work", "fix" | Diagnose → fix → verify → DEVLOG | sonnet |
| **S** Small feature | < 3 files, < 1h | Verify spec exists → implement → DEVLOG | sonnet |
| **L** Large feature | new screen/service, > 3 files | Suggest Opus → full speckit cycle | **opus** |
| **R** Refactor | "refactor", "clean", "extract" | Analyze → propose → implement | sonnet |
| **T** Testing/QA | "test", "QA", "UX", "analyze" | /shiploop-tester | sonnet |
| **D** Discovery | "brainstorm", "design", "ideas", "how should we" | Suggest Opus → /shiploop-brainstorm | **opus** |
| **M** Memory | "what did we", "status", "where are we" | Read `memory/` → answer | haiku |
| **O** Observer | "optimize agents", "improve workflow" | /shiploop-observer | sonnet |
| **E** Expert | "review", "second opinion", "pre-ship check", "root cause" | /shiploop-expert phase=<pre-ship\|in-progress\|blind-bug> | sonnet (via `expert` subagent) |

**Rule for L and D:** state the plan + suggest `/fast` (Opus) before starting.

**Expert consultation (Variant C rollout, Week 1 = opt-in as of 2026-10-03):**
- L-class tasks: _recommend_ `/shiploop-expert phase=in-progress` after plan
  lands and again `phase=pre-ship` before merge. User can skip.
- B-class tasks with no clear root cause: `/shiploop-expert phase=blind-bug`
  with the symptom.
- Capsules live in `.claude/expertise/<domain>.md`. First validated capsule:
  `editorial-portfolio-site.md` (3/3 blind-bug test, 2026-10-03).

### Lifecycle

```
Discovery → Spec → Plan → Tasks → Build → QA → Ship → Retro → (loop)
```

Nothing gets built without passing through `/shiploop-start` or an explicit
`spec.md + plan.md + tasks.md` triple in `specs/<feature>/`.

### Team protocol

- Feature request → **spec first, never code immediately**
- Bug → diagnose root cause → fix → verify → append to `DEVLOG.md`
- Question → direct answer
- After every implementation → update `DEVLOG.md`
- After every QA run → create `memory/qa-iteration-N.md`
- After every release → run `/shiploop-brainstorm stage=retrospective`

### Memory checkpoints

Save `memory/` file at each phase boundary:
- Phase 0 complete → `memory/project-discovery.md`
- Build iteration → `memory/iteration-N.md`
- QA cycle → `memory/qa-iteration-N.md`
- Release → `memory/release-N.md`

### Skills available in `.claude/skills/`

- `/shiploop-start` — single entry point, routes to phase
- `/shiploop-router` — classify any request
- `/shiploop-brainstorm stage=<discovery|post-spec|post-qa|retrospective>` — structured brainstorm
- `/shiploop-tester` — full QA pipeline
- `/shiploop-observer` — check chain health, propose optimizations
- `/shiploop-expert phase=<pre-ship|in-progress|blind-bug>` — consult the
  domain-expert subagent (`.claude/agents/expert.md`); loads cached
  capsule from `.claude/expertise/<domain>.md` or researches fresh
  (hybrid: drafts proposal → user approves → saves)

**Speckit is NOT installed** — spec/plan/tasks documents are authored manually
in `specs/<N>-<slug>/` following the format described in the shiploop-start
skill.

---

## Portfolio-specific rules

## What this is

Ruslan Hrekov's personal portfolio. Single-page scroll experience showcasing
five AI-collaboration case studies. **Minimalist editorial** direction (as of
Sprint 7, 2026-09-23; font pivot 2026-09-24): warm off-white paper, charcoal
ink, monochrome + a single green availability dot, oversized upright Playfair
Display display headings, generous whitespace, rounded cards. A bounded
halftone dot field in the home hero (`HeroDots`) is the one ambient effect;
the cursor brightens it locally (Sprint 28).

Reference: Nizar Ali "Personal Website & Portfolio" (Dribbble shot 24766210).

## Stack (locked)

- Next.js 16 (App Router, Turbopack, TypeScript)
- React 19, Tailwind CSS v4 (no config file — `@theme inline` in `globals.css`)
- `next/font/google` — Playfair Display (weights 400–900, upright) + Inter
- `framer-motion` (`whileInView` fades, `MotionConfig reducedMotion="user"`)
- `lenis` for smooth scroll (auto-disabled under `prefers-reduced-motion`)
- `@vercel/analytics` + `@vercel/speed-insights`

Removed in Sprint 7 (do not reintroduce without a fresh spec):
`three`, `@react-three/fiber`, `@react-three/drei`, `gsap`.

## Design tokens

Single source of truth: `app/globals.css` `:root { ... }` block and the
`@theme inline` mapping to Tailwind utilities.

- Page: `#F5F4EF` (warm paper) · Elevated: `#FFFFFF`
- Ink: `#111` primary · `#2A2A28` body · `#6B6B66` muted · `#A8A8A2` faint (decorative only)
- CTA: `#0A0A0A` on `#FAFAF7` ink
- Status: `#22C55E` (available dot — functional, never decorative)
- Accent: `#A94427` brick (`--accent`, `--accent-ink`, `--accent-soft`) — the one
  emphasis hue: diagram key paths, reading progress, key numbers. Small doses only.
  The one fill exception is the favicon (brick tile, lowercase paper "h"; `scripts/gen-favicon.mjs`).
- Hairline: `rgba(17,17,17,0.08)` · Outline: `rgba(17,17,17,0.14)`
- Imagery: every illustration and device mockup in the **studio** look —
  white objects on warm off-white, side daylight, long shadows, no people or
  text; mockups put the real UI on a device's screen (the only colour). Made
  with `scripts/gen-blog-hero.mjs` (default `--style=studio`). Rules in
  STABLE_LOGIC "Imagery". Screenshots, diagrams and animated covers excluded.
- Serif (display, upright): Playfair Display via `--font-serif` (backed by `--font-display`)
- Sans (body, nav, chrome): Inter via `--font-sans`
- Radii: `--radius-card 16px` · `--radius-tile 12px` · `--radius-pill 999px`
- Section vertical padding: `clamp(96px, 14vh, 176px)`
- Content max: `1200px` · Gutter: `clamp(24px, 5vw, 80px)`

## Motion contract

- Ambient: `<HeroDots />` canvas in the home hero only (Sprint 28, after the
  Nizar Ali reference) — **strictly monochrome**. A bounded 20px-pitch field
  behind the top-right of the hero, faded to nothing at its edges with a CSS
  radial mask; most dots faint (alpha ~0.05) with a seeded scattering of
  darker ones, so it reads as halftone and is the same on every visit. Static
  until the cursor comes near: dots within ~140px brighten and grow with a
  smooth squared falloff (no per-dot chaos) and settle over ~0.7s. No idle
  animation. Pointer reactivity gated by `matchMedia("(hover: hover)")` and
  `prefers-reduced-motion`; the static field still renders on touch and under
  reduced motion. No dot layer anywhere else — reading pages stay plain paper.
- Reveals: `FadeUp` (Framer `whileInView`, ~400ms).
- Cards/buttons: subtle `-translate-y-0.5` on hover/focus-visible.
- `prefers-reduced-motion`:
  - `SmoothScroll` early-returns (native scroll)
  - Framer respects `MotionConfig reducedMotion="user"` (opacity only)
  - `HeroDots` renders static (no pointer reaction)

## File layout

```
proxy.ts                Edge proxy (Next.js 16 convention, was middleware.ts)
                        — sets `geo-eu=1|0` cookie from x-vercel-ip-country
app/                    Next.js App Router
  layout.tsx            Fonts + ConsentProvider + GLOBAL chrome (Nav,
                        Footer) + GA4/PageViews/ConsentBanner/ExternalLinkTracker
                        — children wrapped in `<div class="relative z-10">`
  page.tsx              Home (Sprint 27): Hero (counts row from content +
                        See the work / Start a project) → SelectedWork
                        (ProjectCard 2×2, "4 of 6") → Services → HowItWorks
                        (5 steps in a row) → Benefits → ExperienceMini →
                        Testimonials. Every section uses ui/SectionHeader.
                        Footer card in layout.tsx is the sole closer.
  globals.css           Tokens (:root, incl. v2 additions from
                        specs/19-design-system-v2) + @theme inline mapping +
                        case reader rules ([data-depth="short"] collapses
                        each MDX section to heading + lead)
  not-found.tsx         Root 404 (SectionBadge + Playfair h1 + Home/Selected work CTAs)
  opengraph-image.tsx   Home OG (Playfair embedded via lib/og-fonts)
  sitemap.ts            Async — pulls per-study + per-blog-post lastmod
  rss.xml/route.ts      RSS 2.0 feed (CDATA descriptions, RFC-822 dates,
                        atom:link self-reference) — force-static, revalidate=3600
  (marketing)/
    about/page.tsx      Long-form bio, values, principles, full experience
    services/page.tsx   Full 5-format engagement grid (ServicesFull) + full-time card
    work/page.tsx       Work index (Sprint 23): count in the h1 → role/stack
                        chips with counts + "Showing N of M" → one equal grid
                        of numbered cards (01 / 06), all cases in order
    work/[slug]/
      page.tsx          Case study (Sprint 20): CaseReader (lens + depth) →
                        hero with LensHeadline/LensStats → GlanceBento →
                        ChapterRail + MDX body → "How it was made" receipts
                        (TokenScorecardHero, BuildTimeline, artifacts, devlog)
                        → LensCTA → CaseNav. Article JSON-LD.
      loading.tsx       MDX-bundle skeleton (badge/title/tagline/body pulse)
      not-found.tsx     Case study 404 (SectionBadge + Playfair h1 + Back to work CTA)
      opengraph-image.tsx  Per-slug OG (Playfair embedded)
    blog/page.tsx       Journal index (Sprint 25): count in the h1 → format
                        chips + "Showing N of M" → newest entry wide, the rest
                        as 2-col text tiles (JournalIndex); empty state
    blog/[slug]/
      page.tsx          Blog post (BlogPosting JSON-LD, BackToJournal pill,
                        per-format container width, Receipts aside,
                        BlogReadTracker sentinel at end)
      loading.tsx       MDX-bundle skeleton
      not-found.tsx     Blog 404 (Back to journal CTA)
      opengraph-image.tsx  Per-slug OG with format label in eyebrow
    blog/opengraph-image.tsx  Journal index OG
    resume/page.tsx     Résumé source (Sprint 30): A4 sheet built only from
                        content/* (bio, experience, projects, credentials).
                        Unlinked + noindex — users get the PDF via "Download
                        résumé" buttons (home hero, /about) and footer/contact
                        links. Regenerate public/resume.pdf with
                        `npm run resume:pdf` against `next start`; never edit
                        the PDF by hand
    contact/
      page.tsx          Contact (Sprint 26): sticky left column (status pill,
                        h1, "What happens next" steps, direct channels as
                        labelled rows) | ContactForm with intent radio cards
      actions.ts        Resend server action
      types.ts          Form types
components/
  analytics/            ConsentProvider (context), ConsentBanner (EU-gated),
                        ConsentResetLink (footer), GA4 (script gate),
                        PageViews (route-change gtag config),
                        ExternalLinkTracker (delegated document click),
                        BlogReadTracker (IO sentinel per slug)
  blog/                 JournalIndex (format filter), PostCard (photo card,
                        `lead` = wide with photo, else text tile), format.ts
  canvas/HeroDots.tsx   Bounded halftone dot field, home hero only
  tools/                /tools (Sprint 24): ToolSection (identity + install |
                        impact numbers + Disclosure for method), InstallBlock,
                        SkillGrid (command rows by stage), ScorecardTable,
                        ScorecardMethodology
  case-study/           CaseReader (lens founder|hiring|engineer + depth
                        short|full, localStorage, ?for= pre-select), LensHero,
                        ChapterRail, CaseSection, GlanceBento, LensCTA,
                        CaseNav, ArtifactList, DevlogRefs, TokenScorecardHero,
                        BuildTimeline, AgentReplay
  layout/               Nav (route-based, prefix match; Journal between Work +
                        About), Footer (+ FooterCta card, hidden on /contact),
                        SmoothScroll, SkipToMain, BackToWork, BackToJournal
  sections/             Hero, SelectedWork, ProjectCard, Services (teaser),
                        ServicesFull, WorkIndex, HowItWorks, Benefits,
                        Experience, ExperienceMini, Testimonials,
                        ContactForm, AboutStack, AiStack, Values
  ui/                   SectionHeader (left-aligned eyebrow + h2 + link),
                        SectionBadge, StatusPill, CTAButton (CTALink + CTAButton
                        primitives — variant primary|outline, size sm|md),
                        FadeUp, MaskReveal (trigger on the wrapper)
  mdx/                  CaseStudyBody, BlogPostBody, MdxComponents,
                        BlogComponents (Artifact, Cost, PromptLog, Diff,
                        TechnicalDetail). CaseStudyBody runs
                        lib/rehype-case-sections (wraps each ## in a section)
                        Schematic (Diagram + FlowSchema notation: ISO 5807 /
                        C4 shapes, orthogonal connectors, auto legend,
                        "Read as steps" text alternative)
lib/
  analytics.ts          track(event, params) — wraps window.gtag
  rehype-case-sections.ts  Section wrapper + extractChapters (same ids)
  consent.ts            Cookie helpers (consent + geo readers/writers)
  consent-geo.ts        EU_COUNTRIES set (27 EU + GB + NO/IS/LI + CH) +
                        isEuCountry() helper
  og-fonts.ts           Playfair TTF loader for satori (legacy-UA Google trick)
  og-template.tsx       Shared OG layout (about/services/work/contact)
  motion.ts             reduce-motion hook, easing presets
content/
  projects.ts           5 project metadata + roleTags/stackTags (WorkIndex source)
  services.ts           5 engagement formats (investment ranges = TODO)
  experience.ts         Timeline entries (ExperienceMini + Experience source)
  about.ts              Bio paragraphs + principles (about page source)
  case-studies.ts       Types + loader; CaseStudyFrontmatter extended with
                        optional recruiterSummary / supportingArtifacts / devlogRefs
                        (Artifact type imported from content/blog.ts)
  case-studies/         MDX bodies (filename must match slug — no date prefix)
  case-lenses.ts        Per-case reading-lens copy: glance, status label,
                        headline/stats/CTA per lens (numbers restated from MDX)
  blog.ts               Types + loader (mirror of case-studies.ts convention);
                        BlogFormat, Artifact, BlogFrontmatter, BlogPost;
                        validators throw on invalid format/date/duplicate slug/
                        filename mismatch/featured-without-tagline
  blog/                 MDX bodies at content/blog/<slug>.mdx
```

## Contribution rules

1. Never invent new color values. Extend `globals.css` `:root`. **Ink-led
   palette**: green `#22C55E` is functional (availability); brick `--accent`
   is the single emphasis hue, used sparingly (see STABLE_LOGIC).
2. Two font families only: `--font-serif` (Playfair Display, upright for
   display) and `--font-sans` (Inter, everything else). Do not add a third,
   and don't reintroduce italic display without a fresh design spec.
3. Radii come from tokens (`--radius-card | --radius-tile | --radius-pill`) —
   no arbitrary `rounded-[Npx]`.
4. Any new motion respects `prefers-reduced-motion`. Cursor-reactive effects
   additionally gate on `matchMedia("(hover: hover)")`.
5. Contrast check every new fg/bg pair with
   `python3 /Users/ruslan/.claude/skills/ui-ux-pro/scripts/check_contrast.py`.
6. New illustrations and mockups follow STABLE_LOGIC "Imagery" (studio
   style). No ink drawings, drapes or scenes with people.
7. When you finish a work block, append a `Problem/Decision/Result/Lesson`
   entry to `DEVLOG.md`. When a rule crystallizes, promote it to
   `STABLE_LOGIC.md`.

## Case studies + podcasts

Case study drafts live at
`/Users/ruslan/.claude/projects/-Users-ruslan-portfolio/case_studies/`.
Podcast scripts at
`/Users/ruslan/.claude/projects/-Users-ruslan-portfolio/podcast_scripts/`.
Audio rendering blocked on ElevenLabs Professional Voice Clone — training set
spec at `.claude/projects/-Users-ruslan-portfolio/voice_training/training_script.md`.
