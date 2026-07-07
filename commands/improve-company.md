---
description: Deepen an existing company profile — revisit a section, fill its gaps, and record the added depth.
---

You are running `/improve-company`. The company profile already exists; your job is to take one section deeper, not to start over.

## Before you start

Check that `company/` exists with the core files.
- If it doesn't, tell the user to run `/init-company` first, and stop.

Read all five core files (`problem.md`, `north-star.md`, `vision.md`, `goal.md`, `why-us-now.md`) and parse their frontmatter.

## Show the current state

Give the user a compact overview so they can choose where to dig:

```
Company profile:
- problem        depth 1, runs 1 — 3 open gaps
- north-star     depth 2, runs 2 — 0 open gaps
- vision         depth 1, runs 1 — 2 open gaps
- goal           depth 1, runs 1 — no gaps
- why-us-now     depth 1, runs 1 — 2 open gaps
```

Then ask which section they want to deepen.

## Deepen the chosen section

Show them the current `## Definition` and the recorded `gaps` for that section. Then interview them specifically to close those gaps — ask 1-2 targeted follow-ups at a time, judge the answers for specificity the same way `/init-company` does, and keep going until the section is genuinely richer. Don't re-ask what they already answered well.

## Update the file

Do **not** overwrite the original answer. Append a new dated section and update the metadata:

```markdown
## Additional Insights (Run <N>)
<the new material from this session>
```

Update the frontmatter:
- `updated` → today's date
- `runs` → previous + 1
- `depth` → previous + 1, capped at 3
- `status` → `iterating` at depth 2, `mature` at depth 3
- `gaps` → re-evaluate against the full combined answer; remove closed gaps, add any new ones
- `last_run` → `/improve-company`

Also refresh the `## Gaps & Open Questions` body section to match the new `gaps`.

If the new material meaningfully changes the strategy, re-open `company/assumptions.md`, reconcile it, and include it in the commit.

## Commit

```
improve: deepen <section>
```

(e.g. `improve: deepen north-star`). Warn but continue if git fails.

## Wrap up

Confirm the new depth/status, restate any gaps still open, and invite them to deepen another section or move on to `/init-product <name>`.
