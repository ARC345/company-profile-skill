---
name: improve-product
description: Deepen existing product profile for a specific product.
---

# Improve Product Profile

Your product positioning is defined. Let's deepen it by exploring gaps and refining specific sections.

## What This Does

This skill will:
1. **Check if you have any products** (requires `/init-product` first)
2. **Show list of existing products**
3. **Let you choose a product**
4. **Show current positioning** for that product
5. **Let you choose a section** to deepen
6. **Ask targeted follow-ups** based on gaps
7. **Update the product file** with new insights
8. **Track depth, runs, and status**
9. **Commit to git**

---

## Prerequisites

Before running this skill, you must have:
1. Initialized your company profile with `/init-company`
2. Created at least one product profile with `/init-product {name}`

If you haven't created a product yet, run:
```
/init-product my-product-name
```

---

## How It Works

**Step 1: Verify Products Exist**
- We check: does `company/products/` exist?
- If not: "Run /init-product first"
- If yes: list all products

**Step 2: Choose Product**
```
Which product do you want to improve?
1. analytics-pro
2. automation-engine
3. workflow-builder
```

**Step 3: Review Product Profile**
```
Current Product Profile: analytics-pro
- target-audience [depth: 1, runs: 1] - gaps: 1
- solution [depth: 1, runs: 1] - gaps: 2
- usp [depth: 1, runs: 1] - gaps: 0
- market-positioning [depth: 1, runs: 1] - gaps: 3
```

**Step 4: Choose Section**
- "Which section want to deepen? (audience/solution/usp/positioning)"

**Step 5: Targeted Questions**
- Show current answer
- Show identified gaps
- Ask 1-2 follow-up questions

**Step 6: Update File**
- Append "## Additional Insights (Run 2)"
- Update metadata (depth, runs, updated, gaps)
- Keep original answer (don't replace)

**Step 7: Commit**
- `improve: deepen {product-name} {section}`

---

## Files Updated

For a product named `analytics-pro`, improving the `solution` section:
- Updates: `company/products/analytics-pro/solution.md`

Example after deepening:
```markdown
---
title: Solution
depth: 2
runs: 2
updated: 2026-07-08
status: iterating
---

## Definition
[Original answer from /init-product]

## Additional Insights (Run 2)
[New insights you provided]

## Connections
- Serves: ../north-star.md
- Enables: ../vision.md

## Gaps & Open Questions
- [Updated gaps based on combined answer]
```

---

## Section Options

1. **target-audience** — Refine who your customers are
2. **solution** — Deepen what your product does
3. **usp** — Sharpen competitive differentiation
4. **positioning** — Clarify market category & positioning

---

## Next Steps

After improving:
- Improve another section (run this skill again)
- Once all sections reach depth 3 → status becomes 'mature'
- Run `/improve-company` if company strategy needs refinement
- Create additional products with `/init-product`

---

## Skill Logic Notes

**For implementation:**

1. Check: `listProducts().length > 0`
   - If not: "Run /init-product first"

2. Display products
   ```
   Existing products:
   - analytics-pro
   - automation-engine
   ```

3. Ask: "Which product?"
   - Get user choice
   - Validate it exists

4. Load product files for all 4 sections
   - Parse frontmatter and extract depth, gaps, current answers
   - Display summary

5. Ask: "Which section? (audience/solution/usp/positioning)"
   - Validate choice
   - Load that file

6. Display current answer + gaps

7. Ask targeted follow-ups
   - Assess quality
   - If low, ask 1-2 more follow-ups

8. Read existing file, update:
   - Append "## Additional Insights (Run N)"
   - Parse frontmatter
   - Increment depth, runs
   - Update updated date
   - Re-run gap-detector on combined answer
   - Update gaps list
   - Update status based on depth

9. Write updated file

10. Commit
    - Message: `improve: deepen {productName} {section}`
    - Files: [updated file path]

11. Success message

**Error Handling:**
- Products directory doesn't exist → "Run /init-product first"
- Product not found → "Available products: [list]"
- Invalid section → Show valid options, re-ask
- Git errors → Warning but continue

---

**Ready? Let's deepen your product positioning.**
