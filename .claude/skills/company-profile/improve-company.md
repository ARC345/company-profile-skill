---
name: improve-company
description: Deepen existing company profile by revisiting sections and filling identified gaps.
---

# Improve Company Profile

You're ready to deepen your company strategy. Let's revisit what you've already defined and explore gaps you haven't addressed yet.

## What This Does

This skill will:
1. **Load your existing company profile** (problem, north-star, vision, goal, why-us-now)
2. **Show you identified gaps** from your original answers
3. **Let you choose a section** to deepen further
4. **Ask targeted follow-up questions** based on those gaps
5. **Update your files** with new insights (keeping history)
6. **Track depth, runs, and status** as you iterate

---

## Prerequisites

Before running this skill, you must have already run `/init-company` to create your baseline company profile.

If you haven't initialized your profile yet, please run:
```
/init-company
```

---

## How It Works

**Step 1: Review Current State**
- We'll load all five company sections and show you what's there
- Display any identified gaps or open questions
- Show your depth level (1-3) for each section

**Step 2: Choose a Section**
We'll ask: "Which section do you want to deepen?"
- problem
- north-star
- vision
- goal
- why-us-now

**Step 3: Targeted Questions**
Based on the gaps from your original answer, we'll ask 1-2 follow-up questions designed to fill specific holes.

**Step 4: Merge & Update**
- Your new insights are appended (not replacing original)
- We keep a history: "## Additional Insights (Run 2)"
- Metadata updates: depth, runs, updated date, gaps

**Step 5: Commit**
- Git commit: `improve: deepen {section}`

---

## Files Generated / Updated

When you deepen a section, we update that file:
- Add "## Additional Insights (Run N)" section
- Update metadata:
  - `updated`: Current date
  - `runs`: Increment (1 → 2 → 3)
  - `depth`: Increment (1 → 2 → 3), max 3
  - `status`: 'iterating' or 'mature' based on depth
  - `gaps`: Re-analyzed gaps from new full answer
  - `last_run`: '/improve-company'

Example:
```markdown
---
title: Problem Definition
depth: 2
runs: 2
updated: 2026-07-08
status: iterating
last_run: /improve-company
---

## Definition
[Original answer from /init-company]

## Additional Insights (Run 2)
[New insights you provided]

## Gaps & Open Questions
- [Updated gaps based on combined answer]
```

---

## Next Steps

After improving a section:
- Improve another section (run this skill again)
- Once all sections reach depth 3 → status becomes 'mature'
- Move to `/init-product` to create product-specific positioning
- Use `/improve-product` to iterate on product profiles

---

## Skill Logic Notes

**For implementation:**

1. Check: Does `company/` directory exist?
   - If not: "Run /init-company first"
   
2. Load all 5 company section files and parse frontmatter
   - Extract: depth, runs, gaps, current answers
   
3. Display summary:
   ```
   Current Company Profile:
   - problem [depth: 1, runs: 1] - gaps: 3
   - north-star [depth: 1, runs: 1] - gaps: 1
   - vision [depth: 1, runs: 1] - gaps: 2
   - goal [depth: 1, runs: 1] - gaps: 0
   - why-us-now [depth: 1, runs: 1] - gaps: 2
   ```

4. Ask: "Which section want to deepen? (problem/north-star/vision/goal/why-us-now)"
   - User: "north-star"

5. Load that file, show:
   - Current answer
   - Identified gaps
   - Depth/runs/status

6. Ask targeted follow-ups based on gaps
   - Assess quality of new answer
   - If low quality, ask 1-2 more follow-ups
   
7. Update file:
   - Read existing file
   - Append "## Additional Insights (Run N)"
   - Update frontmatter
   - Re-run gap-detector on combined answer
   - Write updated file

8. Call `commitChanges()` with message: `improve: deepen {section}`

9. Show success message with updated stats

**Error Handling:**
- Company doesn't exist → "Run /init-company first"
- Invalid section → Show valid options, re-ask
- Git errors → Show warning but don't block

---

**Ready? Let's deepen your company strategy.**
