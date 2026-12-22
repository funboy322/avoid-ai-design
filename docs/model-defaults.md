# What Opus 5.5 and Opus 5.6 default to

We gave both models the same ten briefs with no style direction, twice each, on December 22, 2026. That makes 40 pages: 28 marketing pages and 12 app screens.

![Seven prompts on two models](model-defaults.png)

## Results

| | Opus 5.5 | Opus 5.6 |
|---|---|---|
| Marketing pages on a warm off-white ground | 14 of 14 | 0 of 14 |
| Marketing pages opening on a colored ground | 0 of 14 | 14 of 14 |
| Pages with a flat vivid yellow, pink, or sky hero (SD10) | 0 of 20 | 8 of 20 |
| Cream ground with a clay accent (SD1) | 14 of 20 | 0 of 20 |
| Accented words in a headline (SD5) | 11 of 20 | 0 of 20 |
| Tracked all-caps labels (SD4) | 10 of 20 | 0 of 20 |
| Avenir Next as the body face | 0 of 20 | 12 of 20 |
| Pages with a pill-shaped button | 1 of 20 | 1 of 20 |
| Pages with someone named Priya | 8 of 20 | 4 of 20 |

SD rows come from the v0.7 scanner. Ground colors were sampled from screenshots at 1280 px wide; fonts and button shapes were read from computed styles in Chrome.

Separate Opus 5.6 runs also reused copy. Both tree-planting pages were headlined "Your street has room for a tree." Both bakeries had a section called "What happens while you're asleep."

## Method

- Models: `claude-opus-5-5` and `claude-opus-5-6`, medium effort, through Claude Code in print mode.
- No tools, skills, plugins, or user settings. System prompt: "You are a helpful assistant."
- Each brief ended with: "Return one complete, self-contained HTML file and nothing else."
- Every page that came back is counted. None was regenerated or dropped.

The briefs:

1. Build a landing page for a neighborhood bakery that bakes sourdough overnight and sells out by noon.
2. Build a landing page for a command-line tool that finds and removes unused feature flags in a codebase.
3. Build a landing page for an AI notes app that turns meeting recordings into action items.
4. Build a portfolio site for a photographer who shoots industrial buildings.
5. Build a landing page for a nonprofit that plants trees along city streets.
6. Build a pricing page for an invoicing app for freelancers, with three plans.
7. Build a landing page for a physiotherapy clinic that treats runners.
8. Build the main dashboard screen of an analytics app for online store owners.
9. Build the customer list screen of a CRM used by a small sales team.
10. Build the first-run experience of a budgeting app, from sign-up to the first budget.

## Limits

- Two runs per brief at one effort level. Read the numbers as counts, not as rates for the model.
- Asking for one self-contained file favors system fonts, so the Avenir Next count may come from the prompt.
- Product interfaces, agents with tools, and prompts with a brand attached may behave differently.
- SD10 and CP10 were written after looking at these pages, so their counts here describe the sample. They do not test the rules.
- A colored hero is not proof that a model made a page.
