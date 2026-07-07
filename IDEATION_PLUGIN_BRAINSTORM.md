# Ideation Plugin — Brainstorming Summary

**Date:** 2026-07-07  
**Status:** Concept Approved — Ready for Design Doc & Implementation Planning

---

## Core Idea

Build a **cross-harness plugin** that helps capture structured business ideas directly in the project filesystem. Start with ideation brainstorming as MVP, then layer in market research, financials, competitor analysis, pitch deck generation, etc. in future phases.

**Ultimate vision:** A full business planning suite that does everything from ideation to milestones to competitor analysis.

---

## MVP Scope: `/ideation` Plugin

**Phase 1 focus:** Single interactive skill that captures deep, exhaustive ideas.

### Design Decisions

#### 1. **Interaction Model**
- Invoked as `/ideation` (or `/ideation:ideation` in namespaced form)
- Future expansions: `/ideation:market-research`, `/ideation:financials`, `/ideation:competitor-analysis`, etc.
- Works across all harnesses (Claude Code, Codex, Copilot, Gemini CLI, etc.) — not Claude-Code-only

#### 2. **Question Flow: Structured + Adaptive Depth**
- **Linear fixed sequence** of major sections (not dimension-picking)
- **Adaptive follow-up questions** based on answer gaps
- **Auto-determines question count** — enough to exhaustively cover the idea, leaving minimal gaps
- **Quality gates** for each section → asks targeted follow-ups if needed

**Proposed section sequence:**
1. Problem Definition
2. Target Audience / Customer
3. North Star / Vision / Goal
4. Proposed Solution
5. Market Opportunity
6. Resources & Timeline
7. Why You / Why Now

**Depth logic:**
- Ask primary question for section
- Analyze answer for gaps/vagueness
- Ask 1-2 follow-ups if needed ("What specifically…?" / "How does…?" / "What's the status quo?")
- Move to next section once coverage is sufficient
- **Result:** 8-10 quick sessions, 20+ deeper sessions (depends on answer depth)

#### 3. **Storage: Persistent Filesystem**
- Markdown files stored in project directory (e.g., `ideas/{idea-name}.md`)
- Git-trackable, version-controlled
- Can re-run on same idea to continue/add more depth
- One idea per file

#### 4. **Output Format**
```markdown
# {Idea Name}

## Metadata
- Type: Project | Product | Company
- Created: [date]
- Last Updated: [date]
- Status: Brainstorming | In Progress | On Hold

## Problem
[structured answers, gap-filling follow-ups]

## Target Audience
[target customer, sizing if applicable]

## North Star
[goal/vision/metric]

## Proposed Solution
[how it works, differentiation]

## Market Opportunity
[addressable market, trends]

## Resources & Timeline
[what's needed, rough roadmap]

## Why You / Why Now
[founder advantage, timing factors]

## Open Questions & Gaps
[what remains to be explored]
```

#### 5. **No Technical Constraints**
- Doesn't ask technical depth (no architecture questions, no stack decisions)
- Focuses on **idea validation** — problem, market, solution, timing
- Technical questions deferred to future `/ideation:technical-spec` skill

---

## Validation: Is This a Good Idea?

**Yes.** Gap analysis shows:

| Tool | Adaptive Q's | Persistent FS | Markdown-first | Cross-harness | Exhaustive Gaps |
|------|---|---|---|---|---|
| LEANSpark | ✓ | ✗ (web) | ✗ | ✗ | ~ |
| ValidatorAI | ✓ | ✗ (web) | ✗ | ✗ | ~ |
| Claude Strategy Skill | ~ | ✓ | ✓ | ~ | ✓ |
| **Your Plugin** | ✓ | ✓ | ✓ | ✓ | ✓ |

**Unique value:** Markdown-first, git-trackable, exhaustive adaptive ideation for developers.

---

## File vs. Single File Decision

**Decision: Multiple files per idea + index file**

- Each sub-skill (market research, financials, competitor analysis) outputs its own file
- Keeps diffs clean in git
- Easier to reference/link between files
- Scales better as idea grows
- Example structure:
  ```
  ideas/
    my-startup-idea.md (main brainstorm from /ideation)
    my-startup-idea_market-research.md (from /ideation:market-research, phase 2)
    my-startup-idea_financials.csv (from /ideation:financials, phase 2)
    my-startup-idea_index.md (links everything together, optional)
  ```

---

## Future Phases (Post-MVP)

### Phase 2: Orchestrator Skill
- `/ideation:orchestrate` — asks user what they want to explore, recommends sub-skills
- Routes to `/ideation:market-research`, `/ideation:gaps`, `/ideation:timeline`, etc.
- Manages cross-skill state and outputs

### Phase 3+: Sub-skills
- **Market Research Skill** — deep market sizing, TAM/SAM/SOM, trend analysis
- **Gap Analysis Skill** — competitive landscape, positioning gaps, opportunity sizing
- **Timeline & Milestones Skill** — roadmap generation with dependencies
- **Financials Skill** — revenue projections, cost analysis, burn rate (outputs `.csv` / `.xlsx`)
- **Pitch Deck Generator** — converts ideas to structured pitch artifacts
- **Competitor Analysis Skill** — maps competitive landscape

---

## Next Steps

1. **Write Design Document** → `docs/superpowers/specs/YYYY-MM-DD-ideation-plugin-design.md`
2. **User Reviews Spec** → Confirm all decisions before implementation
3. **Invoke `writing-plans` Skill** → Create implementation plan for MVP
4. **Implementation** → Build `/ideation` skill with adaptive question flow

---

## Key Questions Settled

- ✓ Cross-harness plugin (not Claude-Code-only)
- ✓ Persistent filesystem storage (markdown in git)
- ✓ Structured linear flow with adaptive depth
- ✓ MVP = `/ideation` brainstorming skill only
- ✓ Multi-file storage (not single monolith)
- ✓ No dimension-picking; fixed section sequence
- ✓ Auto-determines question count based on gaps

---

## Open Decisions

- **Exact question sequences** — Finalize the specific wording for each section's primary + follow-up questions
- **Gap-detection logic** — Define heuristics for "sufficient coverage" (keyword check? word count? user prompt?)
- **Idea naming/initialization** — How does user provide idea name? Auto-slugify? CLI arg?
- **Resuming a session** — Does `/ideation my-startup-idea` resume the existing idea, or create a new session?

