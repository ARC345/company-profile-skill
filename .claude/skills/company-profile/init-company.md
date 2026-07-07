---
name: init-company
description: Initialize company strategy profile through adaptive questioning. Creates problem.md, north-star.md, vision.md, goal.md, why-us-now.md, assumptions.md with YAML frontmatter.
---

# Initialize Company Profile

Welcome! We're going to deeply articulate your company's strategy over the next 10-20 minutes. This is effortful work—but that's intentional.

When we're done, you'll have clear written answers to guide your company:
- **What problem do you solve?**
- **What's your north star?**
- **What does success look like?** (your vision)
- **What are you achieving in 12-18 months?** (your goal)
- **Why are you uniquely positioned? Why now?**

Additionally, we'll extract and document all the implicit assumptions underlying your strategy—which you can then test and validate.

Let's begin.

---

## Step 1: Problem Definition

**What core problem does your company solve?**

Describe the customer pain point, who experiences it most acutely, what the status quo is today, and why it matters. (Aim for 50+ words; think beyond the surface.)

---

## Step 2: North Star

**What's your north star metric or guiding principle?**

This should be the central measure of success that guides all your decisions. How do you measure it? Why this metric specifically? (Aim to be specific and measurable.)

---

## Step 3: Vision

**What does the world look like when you've succeeded?**

Paint a picture of the long-term aspirational state. What changes for your customers? Who benefits most? What's the impact you want to create? (Think 3-5 years ahead.)

---

## Step 4: Goal

**What are you trying to achieve in the next 12-18 months?**

Describe your near-term objectives and key milestones. How does this ladder up to your vision? What makes it realistic? (Be specific and time-bound.)

---

## Step 5: Why Us & Why Now

**Why is your team uniquely positioned to do this? Why now?**

What's the timing advantage? What unique insight or experience does your team have? Why couldn't someone else do this? (Be honest about your competitive advantages.)

---

## Next: Assumptions & File Generation

After you provide all five answers above, we'll:
1. **Extract implicit assumptions** from your answers (market, competitive, execution, business)
2. **Show you what we extracted** and ask if you want to add, refine, or remove assumptions
3. **Generate six markdown files** with YAML frontmatter:
   - `company/problem.md`
   - `company/north-star.md`
   - `company/vision.md`
   - `company/goal.md`
   - `company/why-us-now.md`
   - `company/assumptions.md`
4. **Commit all files** to git with message: `init: company profile`

---

## Skill Logic Notes

**For skill framework implementation:**

This skill orchestrates the following flow:
1. Display step 1 question → User provides answer → Assess quality with gap-detector
2. If gaps detected → Ask 1-2 follow-up questions → Combine responses
3. Repeat for steps 2-5
4. After all answers collected:
   - Call `extractAssumptions()` on answers object
   - Display assumptions to user
   - Ask: "Want to add/refine any assumptions?"
   - Get additional assumptions
   - Merge with extracted assumptions
5. For each section:
   - Create frontmatter with title, created, updated, tags, depth, status, last_run, runs, gaps
   - Write markdown file via `writeMarkdownFile()`
   - Collect file paths
6. Create assumptions.md file with formatted content
7. Call `commitChanges()` with all file paths and message
8. Show success summary and suggest next step: `/improve-company` or `/init-product <name>`

---

## Implementation Checklist

- [ ] Load all modules: file-utils, gap-detector, assumption-extractor, questions, conversation, git
- [ ] Orchestrate 5-question flow with gap detection and optional follow-ups
- [ ] Extract and present assumptions to user
- [ ] Allow user to add/refine assumptions
- [ ] Generate all 6 markdown files with proper YAML frontmatter
- [ ] Commit changes to git
- [ ] Show summary and next steps
- [ ] Handle errors gracefully (e.g., user cancels, git errors)

---

## Files Generated

Each file has this structure:

```markdown
---
title: [Section Title]
section: company
created: [ISO date]
updated: [ISO date]
tags: [company, strategic, core]
depth: 1
status: initial
last_run: /init-company
runs: 1
gaps: []
---

## Definition
[User answer, possibly combined with follow-up responses]

## Gaps & Open Questions
- (Will be populated on future /improve-company runs)
```

The `assumptions.md` file aggregates all extracted assumptions organized by category (market, competitive, execution, business, testing).

---

## Related Skills

After initializing company strategy:
- **`/improve-company`** — Deepen any section by exploring gaps further
- **`/init-product <name>`** — Add product-specific positioning (requires company profile)

---

**Ready to begin? Provide your answer to Step 1 above.**
