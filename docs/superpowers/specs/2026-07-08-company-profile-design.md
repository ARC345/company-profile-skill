# Company Profile Initialization Plugin — Design Document

**Date:** 2026-07-08  
**Status:** Design Approved — Ready for Implementation Planning  
**Scope:** MVP for Claude Code

---

## Executive Summary

Build a guided skill-based system that helps companies articulate their strategy, positioning, and product landscape in structured markdown files. Users answer adaptive questions through `/init-company`, `/improve-company`, `/init-product`, and `/improve-product` skills. The system stores atomic markdown files (git-trackable) in a dedicated company-profiles repo, learning and deepening understanding over multiple sessions.

**Core thesis:** Putting your company into words is effortful work. The system should be comprehensive, exhaustive, and iterative — not fire-and-forget.

---

## Problem Statement

Companies struggle to:
- Articulate their north star, vision, and positioning clearly
- Maintain alignment between company strategy and product positioning
- Track assumptions explicitly (and test them)
- Have a single source of truth for strategic information accessible to all repos/teams

Existing tools (LEANSpark, ValidatorAI) lack:
- Persistent, git-trackable storage
- Markdown-first design
- Adaptive questioning (learns what gaps remain)
- Cross-tool accessibility (harness-agnostic)

---

## Solution Overview

**Four complementary skills** guide users through structured, adaptive questioning:

| Skill | Purpose | Triggered | Output |
|-------|---------|-----------|--------|
| `/init-company` | Capture company-wide strategy (1st time) | First run | problem.md, north-star.md, vision.md, goal.md, why-us-now.md, assumptions.md |
| `/improve-company` | Deepen company strategy (resuming) | Subsequent runs | Updates existing files, fills gaps |
| `/init-product <name>` | Capture product positioning (1st time) | Per product | target-audience.md, solution.md, usp.md, market-positioning.md |
| `/improve-product <name>` | Deepen product positioning (resuming) | Subsequent runs | Updates existing product files |

**Storage:** Dedicated git repo in org (e.g., `{org}/company-profiles`) with atomic markdown files.

---

## Architecture

### File Structure

```
company-profiles/
├── company/
│   ├── north-star.md
│   ├── vision.md
│   ├── goal.md
│   ├── problem.md
│   ├── why-us-now.md
│   ├── assumptions.md
│   ├── market-radar.md (index/overview)
│   ├── radar/
│   │   ├── acme-corp.md (tagged: type: competitor)
│   │   ├── xyz-labs.md (tagged: type: competitor)
│   │   └── ai-adoption-trend.md (tagged: type: trend)
│   └── products/
│       ├── product-a/
│       │   ├── target-audience.md
│       │   ├── solution.md
│       │   ├── usp.md
│       │   └── market-positioning.md
│       └── product-b/
│           ├── target-audience.md
│           ├── solution.md
│           ├── usp.md
│           └── market-positioning.md
```

### File Format

All files use YAML frontmatter + markdown content:

```markdown
---
title: North Star
section: company
created: 2026-07-08
updated: 2026-07-08
tags: [company, strategic, core]
depth: 1
status: initial
last_run: /init-company
runs: 1
gaps: ["Revenue metrics?", "Scaling timeline?"]
---

## Definition
[Content from adaptive Q&A]

## Key Insight
[Contextual understanding]

## Gaps & Open Questions
[Unanswered questions for next session]
```

**Metadata fields:**
- `depth` — Exploration level (1-3 scale; 1=initial, 2=iterating, 3=mature)
- `status` — initial | iterating | mature
- `runs` — Count of times skill has been run on this file
- `gaps` — Array of follow-up questions for next session
- `tags` — Categorical labels for future querying/organization
- `last_run` — Which skill last updated this file

---

## Tier 1 Sections (MVP Only)

### Company-Level (6 files)

**1. Problem Definition** (`company/problem.md`)
- *Primary question:* "What core problem does your company solve?"
- *Follow-ups if vague:* "Who experiences this problem most acutely?", "What's the status quo today?"
- *Captures:* Customer pain, urgency, scope

**2. North Star** (`company/north-star.md`)
- *Primary question:* "What's your north star metric or guiding principle?"
- *Follow-ups:* "How does this metric define success?", "How do you measure it?"
- *Captures:* Central success metric, strategic anchor

**3. Vision** (`company/vision.md`)
- *Primary question:* "What does the world look like when you've succeeded?"
- *Follow-ups:* "What changes?", "Who benefits most?"
- *Captures:* Long-term aspirational state, impact

**4. Goal** (`company/goal.md`)
- *Primary question:* "What are you trying to achieve in the next 12-18 months?"
- *Follow-ups:* "How does this ladder up to your vision?"
- *Captures:* Near-term objectives, milestones

**5. Why Us & Why Now** (`company/why-us-now.md`)
- *Primary question:* "Why is your team uniquely positioned to do this? Why now?"
- *Follow-ups:* "What's the timing advantage?", "What unique insight do you have?"
- *Captures:* Founder advantage, market timing, competitive differentiation

**6. Assumptions** (`company/assumptions.md`) — Auto-generated + enriched
- *Extraction phase:* Skill analyzes answers to problem/north-star/vision/goal/why-us-now and extracts implicit assumptions
- *Enrichment phase:* Skill asks: "Based on what you've told me, here are the assumptions I'm hearing. Any additional ones?"
- *Captures:*
  - Market assumptions (size, adoption, growth)
  - Competitive assumptions (barriers, differentiation)
  - Execution assumptions (team, timeline)
  - Business assumptions (revenue model, unit economics)
  - Testing strategy (how will you validate?)

**Optional: Market Radar** (`company/radar/`)
- `/init-company` asks: *"Want to add competitors or market trends?"*
- Competitors: `radar/{competitor-name}.md` (tagged: type: competitor)
- Trends: `radar/{trend-name}.md` (tagged: type: trend)
- Atomic, independent files; can be added anytime

### Product-Level (4 files per product)

**1. Target Audience** (`company/products/{name}/target-audience.md`)
- *Primary question:* "Who is the primary customer for this product?"
- *Follow-ups if vague:* "What's their biggest pain point?", "How big is this segment?", "What does a typical customer look like?"
- *Captures:* Customer persona, segment sizing, needs

**2. Solution** (`company/products/{name}/solution.md`)
- *Primary question:* "How does this product solve their problem?"
- *Follow-ups:* "What's unique about your approach?", "Why not use existing alternatives?", "What's the core mechanism?"
- *Captures:* Product mechanism, differentiation, why-not-alternatives

**3. USP** (`company/products/{name}/usp.md`)
- *Primary question:* "What makes this product different from competitors?"
- *Follow-ups:* "What would customers choose you over alternatives?", "What's your defensible advantage?"
- *Captures:* Unique selling proposition, defensible moat, key differentiators

**4. Market Positioning** (`company/products/{name}/market-positioning.md`)
- *Primary question:* "How should customers perceive this product relative to alternatives?"
- *Follow-ups:* "What market category do you own?", "How does this serve the company's north star?"
- *Captures:* Category positioning, relationship to company strategy, customer perception

---

## Question Flow & Adaptive Depth

### Adaptive Questioning Model

1. **Primary question** — Ask the main question for the section
2. **Analyze response** — Assess answer for gaps/vagueness:
   - Sufficient detail? (word count, specificity heuristics)
   - Contradictions with other sections?
   - Actionable/measurable?
3. **Conditional follow-ups** — If gaps detected, ask 1-2 targeted follow-ups
4. **Move forward** — Once coverage is sufficient, proceed to next section
5. **Track gaps** — Record unanswered questions in `gaps` metadata

**Example flow:**
```
Q: "What core problem does your company solve?"
A: "We help small businesses manage their inventory."

Analysis: Clear but vague (which small businesses? which inventory challenges?)

Follow-up: "Which small business verticals are you targeting? (e.g., retail, manufacturing, restaurants)"
A: "Restaurants and cafes."

Follow-up: "What's the #1 inventory challenge they face today?"
A: "Food waste and spoilage tracking."

Assessment: Sufficient detail. Move to next section. Record gap: "Quantify market size."
```

### Result

- **Shallow session:** 8-10 questions (quick pass)
- **Deep session:** 20+ questions (thorough pass)
- **Auto-determined:** Skill adjusts based on answer quality, not fixed count

---

## Skill Workflows

### `/init-company` (First-time initialization)

```
1. Greet & explain: "We're going to deeply articulate your company strategy."
2. Ask Problem → Record gaps
3. Ask North Star → Record gaps
4. Ask Vision → Record gaps
5. Ask Goal → Record gaps
6. Ask Why Us & Why Now → Record gaps
7. Analyze all answers → Extract implicit assumptions
8. Show extracted assumptions + ask: "Any additional assumptions?"
9. Enrich assumptions based on response
10. Generate all files (problem.md, north-star.md, ..., assumptions.md)
11. Suggest: "Want to add competitors/trends to market-radar?"
12. If yes → Add competitor/trend profiles to radar/
13. Commit changes to git with message: "init: company profile"
14. Output: "Profile created. Run `/improve-company` anytime to deepen."
```

### `/improve-company` (Resuming)

```
1. Check: Does company/ exist? (fail gracefully if not)
2. Load all files, review `gaps` metadata
3. Ask: "Which section want to deepen? (problem, north-star, vision, goal, why-us-now, assumptions)"
4. Show current answer + gaps
5. Ask targeted follow-up questions based on gaps
6. Update file (append new insights, update metadata)
7. Re-analyze assumptions if relevant files changed
8. Update assumptions.md if needed
9. Commit: "improve: deepen {section}"
10. Output: "Section updated. Depth increased."
```

### `/init-product <product-name>` (First-time)

```
1. Check: Does company/ exist? (fail if not)
2. Greet: "Let's capture {product-name}'s positioning."
3. Ask Target Audience → Record gaps
4. Ask Solution → Record gaps
5. Ask USP → Record gaps
6. Ask Market Positioning → Record gaps
7. During Market Positioning, explicitly ask: "How does {product-name} serve the company's north star?"
8. Generate all files (target-audience.md, solution.md, usp.md, market-positioning.md)
9. Add reference links to company north-star/vision in product files
10. Commit: "init: {product-name} profile"
11. Output: "Product profile created. Run `/improve-product {product-name}` to deepen."
```

### `/improve-product <product-name>` (Resuming)

```
1. Check: Does company/products/{product-name}/ exist? (fail gracefully if not)
2. Load product files, review `gaps` metadata
3. Ask: "Which section want to deepen? (audience, solution, usp, positioning)"
4. Show current answer + gaps
5. Ask targeted follow-up questions
6. Update file (append new insights)
7. If positioning changed, update references to company strategy
8. Commit: "improve: deepen {product-name} {section}"
9. Output: "Section updated."
```

---

## Skill Interactions & Dependencies

**Prerequisite tree:**
```
/init-company (no prereqs)
  ├→ /improve-company (requires company/ to exist)
  ├→ /init-product (requires company/ to exist)
  │   └→ /improve-product (requires company/ + products/{name}/ to exist)
  └→ Market radar additions (optional, anytime after /init-company)
```

**Company-Product alignment:**
- Products explicitly answer: "How does this product serve the company's north star?"
- Product files link to company files (markdown references)
- Changes to company strategy don't auto-update products (manual sync)

---

## Success Criteria

### User can articulate company strategy
- After `/init-company` + `/improve-company` sessions, user can clearly answer:
  - What problem do we solve?
  - Why do we exist? (north star)
  - Where are we going? (vision)
  - What's our next milestone? (goal)
  - Why are we positioned to win, and why now?

### Products align to company vision
- Each product explicitly states how it serves the north star
- No orphaned products (all link back to company strategy)
- Product positioning is distinct from other products

### Assumptions are explicit & testable
- `assumptions.md` contains falsifiable beliefs (not vague platitudes)
- Includes testing strategy (how will you validate each assumption?)
- Assumptions evolve as company learns

### Files are maintainable
- Atomic structure enables clean git diffs
- Single-file changes don't cascade (low coupling)
- Discoverable by repos in the org

### Learning is visible
- `depth` increases with each `/improve-*` session
- `gaps` shrink over time
- `runs` counter shows engagement

### Data is accessible
- All repos in org can clone/reference `company-profiles` repo
- Markdown is human-readable (no special parsing required)
- No tool lock-in (format-agnostic)

---

## Scope & Phasing

### MVP (This Phase)
- Four skills: `/init-company`, `/improve-company`, `/init-product`, `/improve-product`
- Six company files + product files + optional radar
- Adaptive questioning with gap detection
- YAML frontmatter + markdown storage
- Claude Code implementation

### Phase 2+ (Future)
- **Tier 2 skills:** Market research, ERRC analysis, financials, competitor deep-dives
- **Generation skills:** `/generate-pitch-deck`, `/generate-recruiting-docs`, etc.
- **Querying:** `/company-summary`, `/product-comparison` (summarize across files)
- **Cross-harness:** Extend to Copilot, Gemini, etc.
- **Visual interface:** Browser companion for browsing/linking profiles

---

## Non-Goals (MVP)

- No technical/architecture documentation (deferred to Phase 2)
- No automatic market research data fetching (user-driven)
- No multi-company management (single company per repo)
- No templating engine (plain markdown)
- No visual/graphical interface (CLI + markdown)

---

## Implementation Notes

- **Skill framework:** Implement as Claude Code superpowers skills
- **Storage:** Plain git repo (no special DB; markdown files with YAML frontmatter)
- **Language:** Markdown + YAML (human-readable, git-friendly)
- **Versioning:** Git commits track all changes; `updated` and `runs` metadata in files
- **Error handling:** Graceful failures if prereqs missing (e.g., ask to run `/init-company` first)
- **Assumption extraction:** Simple heuristics (keyword matching, regex patterns) for MVP; can be refined later

---

## Next Steps

1. **Implementation Planning** — Use `superpowers:writing-plans` to create detailed implementation plan
2. **Skill Development** — Build each skill with adaptive questioning logic
3. **Testing** — Validate assumption extraction; test resumability
4. **Integration** — Test with Claude Code; verify git integration
5. **Phase 2 Planning** — Design Tier 2 skills and generation layer
