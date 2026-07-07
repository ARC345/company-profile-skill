---
description: Deepen an existing product profile — pick a product and section, fill its gaps, record added depth.
argument-hint: [product-name]
---

You are running `/improve-product`. A product profile already exists; your job is to take one of its sections deeper.

The product name may be supplied as an argument: `$ARGUMENTS`.

## Before you start

Check that `company/products/` exists and contains at least one product.
- If not, tell the user to run `/init-product <name>` first, and stop.

If `$ARGUMENTS` names an existing product, use it. Otherwise list the available products and ask which one.

## Show the current state

Read the chosen product's four files and show a compact overview:

```
Product: analytics-pro
- target-audience     depth 1, runs 1 — 1 open gap
- solution            depth 1, runs 1 — 2 open gaps
- usp                 depth 2, runs 2 — no gaps
- market-positioning  depth 1, runs 1 — 3 open gaps
```

Then ask which section to deepen (target-audience / solution / usp / market-positioning).

## Deepen the chosen section

Show the current `## Definition` and recorded `gaps`. Interview the user to close them — 1-2 targeted follow-ups at a time, judged for specificity, until the section is genuinely richer. Don't re-ask what's already answered well.

## Update the file

Do **not** overwrite the original. Append:

```markdown
## Additional Insights (Run <N>)
<new material>
```

Update frontmatter: `updated` → today; `runs` → +1; `depth` → +1 capped at 3; `status` → `iterating` at 2, `mature` at 3; `gaps` → re-evaluated against the combined answer; `last_run` → `/improve-product`. Keep the `## Connections` block intact and refresh `## Gaps & Open Questions` to match.

## Commit

```
improve: deepen <product> <section>
```

(e.g. `improve: deepen analytics-pro solution`). Warn but continue if git fails.

## Wrap up

Confirm the new depth/status, restate any gaps still open, and invite them to deepen another section, improve another product, or revisit `/improve-company`.
