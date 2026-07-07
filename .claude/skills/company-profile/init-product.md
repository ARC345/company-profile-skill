---
name: init-product
description: Initialize product-specific positioning for a new product.
---

# Initialize Product Profile

Your company strategy is defined. Now let's build product-specific positioning.

## What This Does

This skill will:
1. **Verify your company profile exists** (products depend on company strategy)
2. **Ask for product name**
3. **Ask 4 product-specific questions:**
   - Target Audience
   - Solution
   - Unique Selling Proposition (USP)
   - Market Positioning
4. **Generate 4 markdown files** in `company/products/{product-name}/`
5. **Link product answers to company north-star & vision**
6. **Commit to git**

---

## Prerequisites

Before creating a product profile, you must have:
1. Initialized your company profile with `/init-company`

---

## The Questions

### Question 1: Target Audience

**Who is the primary customer for this product?**

Describe the specific audience segment:
- Company size / employee count
- Industry / vertical
- Role / persona (who decides, who uses?)
- Key characteristics that make them ideal customers
- What makes them feel the pain your solution addresses?

(Aim for 50+ words; be specific about your ICP)

---

### Question 2: Solution

**What does your product do specifically for this audience?**

Describe:
- The core workflow / capability
- What problems it solves
- How users interact with it
- What integrations or systems does it work with?
- Why would they adopt it over the status quo?

(Aim for 60+ words; focus on user value, not tech)

---

### Question 3: USP (Unique Selling Proposition)

**Why is your product different from competitors?**

Describe:
- What competitors exist and what they do
- Your competitive advantages (10x better at what?)
- Your unique insight or approach
- What trade-offs do you make vs. competitors?
- Why would customers choose you over alternatives?

(Aim for 50+ words; be bold and specific)

---

### Question 4: Market Positioning

**How do you position this product in the market?**

Describe:
- Your category (what are you? "AI-native automation platform"?)
- Your positioning statement (one sentence that captures your value)
- How does this serve your company's north-star?
- Who is the buyer, and what's their buying process?
- How does this product ladder to your vision?

(Aim for 60+ words; tie to company strategy)

---

## Files Generated

For a product named `analytics-pro`, we'll create:
- `company/products/analytics-pro/target-audience.md`
- `company/products/analytics-pro/solution.md`
- `company/products/analytics-pro/usp.md`
- `company/products/analytics-pro/market-positioning.md`
- `company/products/analytics-pro/assumptions.md`

Each file has:
```markdown
---
title: [Section Title]
section: product
product: "analytics-pro"
created: [ISO date]
updated: [ISO date]
tags: [product, strategic, positioning]
depth: 1
status: initial
last_run: /init-product
runs: 1
gaps: []
---

## Definition
[Your answer]

## Connections
- Serves: ../north-star.md (from company)
- Enables: ../vision.md (from company)

## Gaps & Open Questions
- (Will be populated on future /improve-product runs)
```

---

## Workflow

1. **Verify company exists** → if not, error with message to run `/init-company` first
2. **Ask for product name**
3. **Orchestrate 4-question flow:**
   - Show primary question
   - Get user answer
   - Assess quality with gap-detector
   - If gaps → ask 1-2 follow-ups
   - Combine responses
4. **Extract assumptions** from product answers
5. **Generate all 5 files** with proper frontmatter
6. **Create assumptions.md** with extracted assumptions
7. **Commit:** `init: {product-name} profile`
8. **Show summary** with next steps

---

## Next Steps

After creating a product profile:
- Run `/improve-product {product-name}` to deepen specific sections
- Create additional products with `/init-product {another-name}`
- Use product positioning as input for marketing/GTM

---

## Skill Logic Notes

**For implementation:**

1. Check: `companyExists()`
   - If not: Return error "Run /init-company first"

2. Ask: "What's the product name?"
   - Validate: no special chars, reasonable length
   - Confirm: "Create product '{name}'?"

3. Run conversation flow for product (4 questions)
   - Use `runConversationFlow('init-product', { productName: 'name' })`

4. Extract assumptions
   - Call `extractAssumptions(answers)` 

5. Generate files
   - For each section: `getFilePath(section, productName)`
   - Include `product: "{productName}"` in frontmatter
   - Add connections section referencing company north-star/vision

6. Generate assumptions file
   - Path: `company/products/{productName}/assumptions.md`

7. Commit
   - Message: `init: {productName} profile`
   - Files: all created product files

8. Success message
   - Show product files created
   - Suggest: `/improve-product {productName}` next

**Error Handling:**
- Company doesn't exist → "Run /init-company first"
- Product name conflicts → "Product already exists"
- Git errors → Warning but continue

---

**Ready? Let's create your product positioning.**
