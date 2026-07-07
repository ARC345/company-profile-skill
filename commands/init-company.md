---
description: Capture your company's core strategy (problem, north star, vision, goal, why-us/now) as git-tracked markdown.
---

You are running `/init-company`. Your job is to interview the user about their company, then write their answers to disk as atomic markdown files and commit them.

This is meant to be effortful. Putting a company into words is real work — don't rush it, don't accept vague answers, and don't fill things in for the user.

## Before you start

Check whether `company/` already exists in the current directory.
- If `company/north-star.md` (or other core files) already exist, tell the user their company profile is already initialized and suggest `/improve-company` instead. Ask if they want to overwrite before proceeding.
- Otherwise, greet them briefly, explain this will take 10-20 minutes and cover five areas, then begin.

## The interview

Ask about these five sections **one at a time**. Never dump all the questions at once. Wait for each answer before moving on.

1. **Problem** — What core problem does your company solve? Who feels it most acutely, and what's the status quo today?
2. **North Star** — What's your north star metric or guiding principle? How is it measured, and why that one?
3. **Vision** — What does the world look like once you've succeeded? What changes, and for whom?
4. **Goal** — What are you trying to achieve in the next 12-18 months? How does it ladder up to the vision?
5. **Why Us & Why Now** — Why is this team uniquely positioned? Why is now the right moment?

**Adaptive depth — this is the important part.** After each answer, judge it yourself:
- Is it specific, or generic enough that it could describe any company?
- Does it actually answer the question, or dodge it?
- Are there obvious unanswered follow-ups (a claim with no evidence, a metric with no number, a "why now" with no timing)?

If the answer is thin, ask 1-2 pointed follow-up questions before moving on. Push back gently on buzzwords and ask for concrete specifics. Only advance to the next section once the answer would actually be useful to someone reading it cold. Keep track of any gaps you couldn't get the user to resolve — you'll record them.

## After the five answers: assumptions

Read back across everything they told you and surface the **implicit assumptions** their strategy is betting on — things they stated as fact that are really unproven beliefs. Group them into: Market, Competitive, Execution, Business. For each, phrase it as a falsifiable statement (something that could be proven wrong), not a platitude.

Show the user the assumptions you extracted, then ask: *"Which of these feels shaky, and what assumptions did I miss?"* Fold their response in.

## Writing the files

Create the `company/` directory and write one file per section:
`company/problem.md`, `company/north-star.md`, `company/vision.md`, `company/goal.md`, `company/why-us-now.md`, and `company/assumptions.md`.

Each file uses this exact frontmatter shape:

```markdown
---
title: North Star
section: company
created: <today's date, YYYY-MM-DD>
updated: <today's date, YYYY-MM-DD>
tags: [company, strategic, core]
depth: 1
status: initial
last_run: /init-company
runs: 1
gaps: [<any unresolved follow-up questions, as short strings; [] if none>]
---

## Definition
<the user's answer, cleaned up into clear prose — their words, not yours>

## Gaps & Open Questions
<bullet list of the unresolved gaps, or "None — answer was thorough.">
```

The `assumptions.md` file uses `title: Assumptions`, `tags: [company, strategic, testable]`, and instead of `## Definition` uses one `##` section per category (Market / Competitive / Execution / Business) with the assumptions as bullets, plus a `## How to test these` section.

Use the real current date. Preserve the user's voice — clean up grammar, don't invent content.

## Commit

Stage the six files and commit with exactly:

```
init: company profile
```

If the directory isn't a git repo, run `git init` first (tell the user you're doing it). If git fails, warn but don't lose their answers — the files on disk are what matter.

## Wrap up

Show a short summary: which files were created, and 2-3 of the most important gaps or shaky assumptions worth revisiting. Then point them at the next step: `/improve-company` to go deeper on any section, or `/init-product <name>` to add a product.
