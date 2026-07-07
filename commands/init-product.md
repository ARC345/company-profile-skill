---
description: Capture positioning for one product under your company (audience, solution, USP, market positioning).
argument-hint: <product-name>
---

You are running `/init-product`. Your job is to interview the user about a specific product and write its positioning to disk, linked to the company strategy.

The product name may be supplied as an argument: `$ARGUMENTS`. If it's empty, ask for it. Slugify it for the folder (lowercase, hyphens) but keep the display name for prose.

## Before you start

Check that `company/` exists (products depend on company strategy).
- If it doesn't, tell the user to run `/init-company` first, and stop.

Skim `company/north-star.md` and `company/vision.md` so you can tie the product back to them later. If `company/products/<slug>/` already exists, warn that the product is already initialized and suggest `/improve-product <name>` instead.

## The interview

Ask about these four sections **one at a time**, adapting depth with follow-ups exactly as `/init-company` does — push for specifics, reject generic answers.

1. **Target Audience** — Who is the primary customer? Segment, industry, role/persona, and why they feel this pain acutely. (Push for a concrete ICP, not "businesses.")
2. **Solution** — What does the product actually do for them? The core workflow, how they interact with it, why they'd adopt it over the status quo.
3. **USP** — Why is this different from the alternatives? Who the competitors are, the concrete advantage, the unique insight, the trade-offs you accept.
4. **Market Positioning** — What category do you own, in one sentence? Who's the buyer, and — explicitly — **how does this product serve the company's north star?**

## After the four answers: assumptions

Surface the implicit assumptions this product bets on (Market / Competitive / Execution / Business), phrased as falsifiable statements. Show them, ask what's shaky and what's missing, and fold in the response.

## Writing the files

Create `company/products/<slug>/` and write:
`target-audience.md`, `solution.md`, `usp.md`, `market-positioning.md`, and `assumptions.md`.

Each section file uses this frontmatter and body:

```markdown
---
title: Target Audience
section: product
product: "<slug>"
created: <today, YYYY-MM-DD>
updated: <today, YYYY-MM-DD>
tags: [product, strategic, positioning]
depth: 1
status: initial
last_run: /init-product
runs: 1
gaps: [<unresolved follow-ups; [] if none>]
---

## Definition
<the user's answer as clear prose>

## Connections
- Serves: ../../north-star.md
- Enables: ../../vision.md

## Gaps & Open Questions
<the gaps, or "None — answer was thorough.">
```

The `assumptions.md` file uses `title: Assumptions`, `tags: [product, strategic, testable]`, one `##` section per category, and a `## How to test these` section. Use the real current date and preserve the user's voice.

## Commit

```
init: <slug> profile
```

Run `git init` first if needed. Warn but continue if git fails.

## Wrap up

Summarize the files created, call out the shakiest assumption and how the product ties (or doesn't yet cleanly tie) to the north star, and suggest `/improve-product <slug>` to go deeper or `/init-product <another>` for the next product.
