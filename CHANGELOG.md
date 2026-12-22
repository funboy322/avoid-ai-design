# Changelog

## 0.7.0 (2026-12-22)

A new model shipped, so we measured what it falls back on: 40 pages, the same ten briefs on Opus 5.5 and Opus 5.6. The cream look went away and a new one took its place.

### Added

- **SD10, the flat vivid color block as the hero.** All 14 Opus 5.6 marketing pages opened on a colored ground, four of them nearly the same yellow. The scanner reports the vivid yellow, pink, and sky grounds.
- **CP10, the model's stock cast of names.** A Priya appeared on 12 of the 40 pages. Reported at three or more names from the list in one file.
- **K15, pill-shaped buttons by reflex.** Named in Anthropic's Opus 5.5 guide. In the catalog only: our own test found them on 1 of 20 pages per model, so the scanner does not flag them.
- **`docs/model-defaults.md`**, with the briefs, settings, counts, and limits of the test, and `docs/model-defaults.png`, seven prompts side by side.
- 75 scanner rules, 93 catalog tells, 21 regression tests. Catalog sources 34 to 36.

### Fixed

- **SD1 no longer mistakes a status color for the accent.** A red used only for errors, losses, or warnings on an off-white page was reported as cream plus terracotta. Four of 18 SD1 reports on the Opus 5.5 pages were wrong this way. Those pages now get SD9 when the ground is cream.

## 0.6.0 (2026-12-07)

The skill looked at landing pages. Generated apps converge inside the product too, so this release covers the screens behind the sign-in.

### Added

- **Product UI (A1 to A5), a new catalog category, all checked by the scanner:** the templated three-slide onboarding (A1), the stock empty state, "No projects yet, create your first project" (A2), vague error copy, "Something went wrong" (A3), the overstuffed dashboard with an AI-insights banner, tip of the day, and getting-started checklist (A4), and the stock KPI card row with "+20.1% from last month" (A5).
- **Four more tells:** the tilted product mockup (L12), template placeholder content such as "Acme Inc" and "m@example.com" (IM6), testimonials signed "Sarah K." (CP9), and framework starters left in, such as "Create Next App" and `vite.svg` (F3). SD4m now also flags monospace on buttons and inputs.
- 73 scanner rules and 90 catalog tells. 18 regression tests, including false-positive checks for a specific error message and a real empty state.
- **An app demo.** `examples/demo/app-slop.html` is the Cadence dashboard as an AI tool builds it (21 findings); `app-refined.html` is the same data on the Cohort design system, built around one question (no findings). `docs/demo-app.png` shows both. `AUDIT.md` section 7 has the run.
- Catalog sources 30 to 33: Built In on stock product UI (Nov 25, 2026), Paralect, Sailop, and DIXI's HTTP Archive counts for shadcn/ui.

## 0.5.0 (2026-11-15)

Both model vendors now publish lists of the looks their own models fall back on. This release checks for the new names, and admits that this repo's own demo was one of them.

### Added

- **14 tells, all checked by the scanner (64 rules now, 81 tells in the catalog).**
  - **SD9**, the palettes OpenAI's GPT-5.5 frontend guide names as defaults: a dark blue or slate ground, brown or espresso with orange, beige or sand.
  - **C10**, the one-note palette: ground, ink, and accents all from one hue family.
  - **C11**, decorative orbs, bokeh, and glow blobs.
  - **L10**, the faint grid or dot pattern behind the hero, and **L11**, a big number as the hero (named in Anthropic's revised `frontend-design`).
  - **K13**, the pulsing status dot, and **K14**, check marks in tinted circles.
  - **M7**, the headline that types itself out; **M8**, every card lifting on hover; **M9**, the auto-scrolling logo strip.
  - **CP7**, "Not X. Y." slogans, and **CP8**, unsourced social-proof claims such as "Trusted by 10,000+ teams."
  - **IM5**, a five-star row on every testimonial, and **F2**, section-label comments such as `{/* Hero Section */}`.
- **The stack.** Each file in the report shows how many distinct tells it carries, marked as a template at six or more. In a 2026 count of 120 AI-built pages, 57 carried six or more. JSON output has a `stacks` field.
- Catalog sources 24 to 29: OpenAI's GPT-5.4 and GPT-5.5 frontend guidance, the 120-page count, two tell write-ups, and the Anthropic revision.

### Changed

- The demo is repainted. `refined.html` and `faq.html` were navy on blue-grey with a blue heat ramp, which C10 flags as one-note. The cohort table now uses a diverging scale (ochre below the typical cohort, blue above) on neutral grey and graphite, so the two colors carry two meanings. `after-wallboard.html` moved from dark navy (SD9) to a neutral charcoal. All `docs/` images are re-rendered.
- "What not to over-flag" now says which vendor rules are taste rather than tells (zero letter-spacing, no fluid type), and when a big hero number is the brief.

## 0.4.0 (2026-09-24)

The first "after" in this repo's own demo looked tasteful and still read as AI-made. This release is about why that happens, and about catching it in code.

### Added

- **A scanner with no dependencies.** `scripts/detect.mjs` checks source for 50 code-certain tells and reports them by catalog ID and severity. It has JSON output, exits with 2 on any P0 or P1 (so it can gate CI), honors ignore comments for choices a brief asked for, and has a `--hook` mode for a Claude Code `PostToolUse` hook. Regression tests live in `scripts/detect.test.mjs`.
- **Second-order defaults (SD1 to SD8).** The looks models land on once they avoid the purple gradient, built on the five clusters Anthropic's `frontend-design` skill now lists: cream with a terracotta accent, near-black with one acid-green accent, broadsheet cosplay, the card kit, and template chrome. Also one accented headline word, decorative 01 / 02 / 03, fake window dots, and the emerald fallback.
- 17 more tells since the last release: a face declared but never loaded (T7), one family at a flat scale (T6), dark mode nobody asked for (C7), one hue pretending to be two (C8), muted text below WCAG AA (C9), the cookie-cutter section order with the silhouette test (L9), stock Aceternity and Magic UI effects (K10), cards inside cards (K11), status-chip soup (K12), bounce easing (M4), count-up stats (M5), motion that ignores reduced-motion (M6), tricolon slogans (CP4), Title Case Everything (CP5), generic CTA labels (CP6), generator signatures left in (F1), and design-system drift across pages (X1).
- `references/design-md-template.md`: a contract for multi-page work in Google's open DESIGN.md format.
- The catalog marks every tell by how you confirm it: the scanner, a render, or judgment.

### Changed

- The workflow grounds each direction in the product's own world, writes a compact plan, and reviews that plan against the defaults before any code is written.
- `aesthetic-directions.md` is now a vocabulary, not a menu. Each direction names the default cluster it sits next to.
- The demo is rebuilt. Four directions for the same analytics page (Cohort, Tempo, Wallboard, Funnel) each come from the product, and the scanner finds no design tells in any of them. A second page (FAQ) shows one system across pages, next to a copy that drifted.
- "What not to over-flag" now says plainly that a tell is evidence of a default, never proof that a model made the page.
- `SKILL.md` frontmatter follows the agentskills.io spec: `version` moved under `metadata`.
- README: install with `npx skills add`, the scanner, the optional hook, and how this skill relates to other anti-slop tools.

### Fixed

- The previous demo passed its own checks and landed in the clusters above. `examples/demo/AUDIT.md`, section 5, has the details.
- The catalog's C1 fix snippet used `#f4f1ea` with a terracotta accent, and T1 suggested Fraunces, which T2 lists as overused. Fix snippets now name roles instead of values.

## Earlier

Versions up to 0.2.0 and the unreleased cross-page consistency work are in the git history.
