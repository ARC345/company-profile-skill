# Company Profile Initialization Plugin — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build four Claude Code superpowers skills (`/init-company`, `/improve-company`, `/init-product`, `/improve-product`) that guide users through structured, adaptive questioning to capture company and product strategy in markdown files.

**Architecture:** Four skills with shared utility modules. Skills use conversational turns to ask questions, analyze response quality, ask conditional follow-ups, and generate/update markdown files with YAML frontmatter. Files stored in a dedicated git repo with atomic structure (one file per section). Gap detection heuristics determine answer quality; assumption extraction synthesizes implicit assumptions from answers.

**Tech Stack:** Claude Code superpowers skills (markdown + YAML), Node.js for skill logic, git CLI for commits, YAML + Markdown for file storage.

## Global Constraints

- Skill framework: Claude Code superpowers skills
- Storage format: Plain markdown + YAML frontmatter (no database)
- Git integration: Commit changes automatically after file generation
- Single company per repo (no multi-tenancy)
- Company must exist before products can be initialized
- All file paths relative to repo root: `company/`, `company/products/{name}/`, etc.
- Metadata fields: title, section, created, updated, tags, depth, status, last_run, runs, gaps
- Adaptive depth: Auto-determine follow-ups based on answer quality (word count > 50 chars, specificity checks)
- No technical documentation in MVP (Phase 2+)

---

## File Structure

```
.claude/
└── skills/
    └── company-profile/
        ├── init-company.md (skill: /init-company)
        ├── improve-company.md (skill: /improve-company)
        ├── init-product.md (skill: /init-product)
        ├── improve-product.md (skill: /improve-product)
        └── lib/
            ├── file-utils.js (read/write markdown + YAML)
            ├── gap-detector.js (analyze answer quality)
            ├── assumption-extractor.js (extract implicit assumptions)
            └── questions.js (question definitions & metadata)

docs/superpowers/
└── specs/
    └── 2026-07-08-company-profile-design.md (existing)

company/
├── north-star.md
├── vision.md
├── goal.md
├── problem.md
├── why-us-now.md
├── assumptions.md
├── radar/
└── products/
    └── {product-name}/
```

---

## Task 1: Build File Utilities Module

**Files:**
- Create: `.claude/skills/company-profile/lib/file-utils.js`
- Create: `.claude/skills/company-profile/lib/constants.js`

**Interfaces:**
- Produces: `readMarkdownFile(filePath)` → `{ frontmatter: object, content: string }`
- Produces: `writeMarkdownFile(filePath, frontmatter, content)` → void
- Produces: `ensureDirectoryExists(dirPath)` → void
- Produces: `getFilePath(section, productName?)` → string

- [ ] **Step 1: Create constants file with section mappings**

```javascript
// .claude/skills/company-profile/lib/constants.js

const SECTIONS = {
  // Company sections
  PROBLEM: 'problem',
  NORTH_STAR: 'north-star',
  VISION: 'vision',
  GOAL: 'goal',
  WHY_US_NOW: 'why-us-now',
  ASSUMPTIONS: 'assumptions',
};

const SECTION_TITLES = {
  [SECTIONS.PROBLEM]: 'Problem Definition',
  [SECTIONS.NORTH_STAR]: 'North Star',
  [SECTIONS.VISION]: 'Vision',
  [SECTIONS.GOAL]: 'Goal',
  [SECTIONS.WHY_US_NOW]: 'Why Us & Why Now',
  [SECTIONS.ASSUMPTIONS]: 'Assumptions',
};

const COMPANY_SECTIONS = [
  SECTIONS.PROBLEM,
  SECTIONS.NORTH_STAR,
  SECTIONS.VISION,
  SECTIONS.GOAL,
  SECTIONS.WHY_US_NOW,
];

const PRODUCT_SECTIONS = {
  AUDIENCE: 'target-audience',
  SOLUTION: 'solution',
  USP: 'usp',
  POSITIONING: 'market-positioning',
};

const PRODUCT_SECTION_TITLES = {
  [PRODUCT_SECTIONS.AUDIENCE]: 'Target Audience',
  [PRODUCT_SECTIONS.SOLUTION]: 'Solution',
  [PRODUCT_SECTIONS.USP]: 'USP',
  [PRODUCT_SECTIONS.POSITIONING]: 'Market Positioning',
};

const DEFAULT_FRONTMATTER = {
  depth: 1,
  status: 'initial',
  runs: 1,
  gaps: [],
  tags: [],
};

module.exports = {
  SECTIONS,
  SECTION_TITLES,
  COMPANY_SECTIONS,
  PRODUCT_SECTIONS,
  PRODUCT_SECTION_TITLES,
  DEFAULT_FRONTMATTER,
};
```

- [ ] **Step 2: Create file-utils module with markdown I/O**

```javascript
// .claude/skills/company-profile/lib/file-utils.js

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { DEFAULT_FRONTMATTER } = require('./constants');

/**
 * Read markdown file with YAML frontmatter
 * @param {string} filePath - Relative path to file
 * @returns {object} { frontmatter, content, exists }
 */
function readMarkdownFile(filePath) {
  const absolutePath = path.join(process.cwd(), filePath);
  
  if (!fs.existsSync(absolutePath)) {
    return { frontmatter: null, content: '', exists: false };
  }

  const fileContent = fs.readFileSync(absolutePath, 'utf-8');
  
  // Parse frontmatter
  const frontmatterMatch = fileContent.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  
  if (!frontmatterMatch) {
    return { frontmatter: null, content: fileContent, exists: true };
  }

  const frontmatter = yaml.load(frontmatterMatch[1]);
  const content = frontmatterMatch[2].trim();

  return { frontmatter, content, exists: true };
}

/**
 * Write markdown file with YAML frontmatter
 * @param {string} filePath - Relative path to file
 * @param {object} frontmatter - YAML frontmatter object
 * @param {string} content - Markdown content
 */
function writeMarkdownFile(filePath, frontmatter, content) {
  const absolutePath = path.join(process.cwd(), filePath);
  const dirPath = path.dirname(absolutePath);

  // Ensure directory exists
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  // Serialize frontmatter + content
  const yamlStr = yaml.dump(frontmatter, { lineWidth: -1 });
  const fileContent = `---\n${yamlStr}---\n\n${content}`;

  fs.writeFileSync(absolutePath, fileContent, 'utf-8');
}

/**
 * Get standard file path for company/product section
 * @param {string} section - Section name (e.g., 'north-star', 'solution')
 * @param {string?} productName - Optional product name
 * @returns {string} Relative file path
 */
function getFilePath(section, productName = null) {
  if (productName) {
    return `company/products/${productName}/${section}.md`;
  }
  return `company/${section}.md`;
}

/**
 * Check if company profile exists
 * @returns {boolean}
 */
function companyExists() {
  return fs.existsSync(path.join(process.cwd(), 'company'));
}

/**
 * Check if product profile exists
 * @param {string} productName
 * @returns {boolean}
 */
function productExists(productName) {
  return fs.existsSync(path.join(process.cwd(), `company/products/${productName}`));
}

/**
 * Get list of existing products
 * @returns {string[]} Array of product names
 */
function listProducts() {
  const productsDir = path.join(process.cwd(), 'company/products');
  if (!fs.existsSync(productsDir)) {
    return [];
  }
  return fs.readdirSync(productsDir).filter(
    f => fs.statSync(path.join(productsDir, f)).isDirectory()
  );
}

module.exports = {
  readMarkdownFile,
  writeMarkdownFile,
  getFilePath,
  companyExists,
  productExists,
  listProducts,
};
```

- [ ] **Step 3: Test file utilities with basic I/O**

```bash
# Manual test: Create .claude/skills/company-profile/lib/__tests__/file-utils.test.js
# For now, verify by running a simple Node script:

node -e "
const utils = require('./lib/file-utils');
const { SECTIONS } = require('./lib/constants');
console.log('Path for problem:', utils.getFilePath(SECTIONS.PROBLEM));
console.log('Path for product:', utils.getFilePath('solution', 'acme-crm'));
"
```

Expected: Correct paths printed (company/problem.md, company/products/acme-crm/solution.md)

- [ ] **Step 4: Commit**

```bash
git add .claude/skills/company-profile/lib/file-utils.js \
        .claude/skills/company-profile/lib/constants.js
git commit -m "feat: add file utilities and constants for company profile skills"
```

---

## Task 2: Build Gap Detector Module

**Files:**
- Create: `.claude/skills/company-profile/lib/gap-detector.js`

**Interfaces:**
- Produces: `assessAnswerQuality(answer, section)` → `{ isQualityGood: boolean, gaps: string[] }`
- Produces: `getFollowUpQuestions(answer, section)` → `string[]`

- [ ] **Step 1: Create gap detector with quality heuristics**

```javascript
// .claude/skills/company-profile/lib/gap-detector.js

/**
 * Assess if an answer has sufficient quality/depth
 * @param {string} answer - User's answer
 * @param {string} section - Section name (e.g., 'problem', 'north-star')
 * @returns {object} { isQualityGood, gaps }
 */
function assessAnswerQuality(answer, section) {
  const trimmed = answer.trim();
  
  // Baseline: minimum length check
  if (trimmed.length < 20) {
    return {
      isQualityGood: false,
      gaps: [`Answer too brief (${trimmed.length} chars). Please provide more detail.`],
    };
  }

  // Section-specific heuristics
  const heuristics = {
    problem: [
      { check: () => trimmed.split(' ').length < 15, gap: 'Who specifically experiences this problem?' },
      { check: () => !hasKeywords(['pain', 'problem', 'challenge', 'difficult', 'struggle']), gap: 'What makes this a real problem?' },
      { check: () => !hasKeywords(['currently', 'today', 'status quo']), gap: 'What\'s the current state/status quo?' },
    ],
    'north-star': [
      { check: () => !hasKeywords(['metric', 'measure', 'track', '%', 'goal', 'target']), gap: 'How do you measure this north star?' },
      { check: () => trimmed.split(' ').length < 10, gap: 'How does this metric define success?' },
    ],
    vision: [
      { check: () => !hasKeywords(['world', 'future', 'when', 'succeed', 'achieved']), gap: 'Paint the picture: what does success look like?' },
      { check: () => !hasKeywords(['change', 'impact', 'benefit', 'transforms']), gap: 'What specifically changes?' },
    ],
    goal: [
      { check: () => !hasKeywords(['month', 'quarter', 'year', 'timeline']), gap: 'What\'s your timeframe (e.g., next 12-18 months)?' },
      { check: () => !hasKeywords(['achieve', 'reach', 'build', 'launch', 'target']), gap: 'What concrete milestones?' },
    ],
    'why-us-now': [
      { check: () => !hasKeywords(['team', 'founder', 'experience', 'background']), gap: 'What makes your team uniquely positioned?' },
      { check: () => !hasKeywords(['timing', 'market', 'trend', 'now', 'advantage']), gap: 'Why now? What\'s the market timing?' },
    ],
  };

  const gaps = [];
  const heuristic = heuristics[section] || [];

  for (const h of heuristic) {
    if (h.check()) {
      gaps.push(h.gap);
    }
  }

  return {
    isQualityGood: gaps.length === 0,
    gaps,
  };
}

/**
 * Get suggested follow-up questions based on gaps
 * @param {string} answer - User's answer
 * @param {string} section - Section name
 * @returns {string[]} Array of 1-2 follow-up questions
 */
function getFollowUpQuestions(answer, section) {
  const { gaps } = assessAnswerQuality(answer, section);
  
  if (gaps.length === 0) {
    return [];
  }

  // Return first 2 gaps as follow-up prompts
  return gaps.slice(0, 2);
}

/**
 * Helper: Check if answer contains keywords
 * @private
 */
function hasKeywords(keywords, text = null) {
  return keywords.some(kw => text.toLowerCase().includes(kw.toLowerCase()));
}

module.exports = {
  assessAnswerQuality,
  getFollowUpQuestions,
};
```

- [ ] **Step 2: Test gap detector**

```bash
node -e "
const { assessAnswerQuality } = require('./lib/gap-detector');

const answer1 = 'We help small businesses manage inventory.';
console.log('Shallow answer:', assessAnswerQuality(answer1, 'problem'));

const answer2 = 'We help restaurants and cafes reduce food waste through AI-powered spoilage tracking, which costs them thousands monthly in waste.';
console.log('Deep answer:', assessAnswerQuality(answer2, 'problem'));
"
```

Expected: First answer shows gaps, second shows quality is good.

- [ ] **Step 3: Commit**

```bash
git add .claude/skills/company-profile/lib/gap-detector.js
git commit -m "feat: add gap detection for answer quality assessment"
```

---

## Task 3: Build Assumption Extractor Module

**Files:**
- Create: `.claude/skills/company-profile/lib/assumption-extractor.js`

**Interfaces:**
- Produces: `extractAssumptions(answers)` → `{ market: [], competitive: [], execution: [], business: [] }`
- Produces: `formatAssumptionsContent(assumptions)` → `string` (markdown)

- [ ] **Step 1: Create assumption extractor**

```javascript
// .claude/skills/company-profile/lib/assumption-extractor.js

/**
 * Extract implicit assumptions from company profile answers
 * @param {object} answers - Answers object with keys: problem, northStar, vision, goal, whyUsNow
 * @returns {object} { market: [], competitive: [], execution: [], business: [], testing: [] }
 */
function extractAssumptions(answers) {
  const assumptions = {
    market: [],
    competitive: [],
    execution: [],
    business: [],
    testing: [],
  };

  const { problem, northStar, vision, goal, whyUsNow } = answers;

  // Market assumptions (from problem, goal, whyUsNow)
  if (problem) {
    if (problem.includes('small')) assumptions.market.push('Market segment exists and is significant enough to sustain business');
    if (problem.includes('grow') || problem.includes('scale')) assumptions.market.push('Market is growing or expanding');
  }
  if (goal) {
    assumptions.market.push(`Market can support growth targets mentioned: "${goal.substring(0, 50)}..."`);
  }

  // Competitive assumptions (from whyUsNow, problem)
  if (whyUsNow) {
    if (whyUsNow.includes('unique') || whyUsNow.includes('only')) {
      assumptions.competitive.push('No existing solution solves this at competitive price/quality');
    }
    if (whyUsNow.includes('timing') || whyUsNow.includes('trend')) {
      assumptions.competitive.push('Market timing gives competitive advantage vs. existing players');
    }
  }

  // Execution assumptions (from goal, whyUsNow)
  if (goal && goal.length > 0) {
    assumptions.execution.push(`Can achieve stated goal within assumed timeframe`);
  }
  if (whyUsNow && whyUsNow.includes('team')) {
    assumptions.execution.push('Current team has skills/resources to execute');
  }

  // Business assumptions (from northStar, problem)
  if (northStar && northStar.includes('revenue')) {
    assumptions.business.push('Revenue model is sustainable at scale');
  }
  if (problem) {
    assumptions.business.push('Customer has budget/willingness to pay for solution');
  }

  // Testing assumptions
  assumptions.testing.push('Validate market size and customer willingness to pay');
  assumptions.testing.push('Test product-market fit with early adopters');

  return assumptions;
}

/**
 * Format assumptions into markdown content
 * @param {object} assumptions - Assumptions from extractAssumptions()
 * @returns {string} Markdown content
 */
function formatAssumptionsContent(assumptions) {
  const sections = [];

  if (assumptions.market.length > 0) {
    sections.push('## Market Assumptions\n' + assumptions.market.map(a => `- ${a}`).join('\n'));
  }

  if (assumptions.competitive.length > 0) {
    sections.push('## Competitive Assumptions\n' + assumptions.competitive.map(a => `- ${a}`).join('\n'));
  }

  if (assumptions.execution.length > 0) {
    sections.push('## Execution Assumptions\n' + assumptions.execution.map(a => `- ${a}`).join('\n'));
  }

  if (assumptions.business.length > 0) {
    sections.push('## Business Assumptions\n' + assumptions.business.map(a => `- ${a}`).join('\n'));
  }

  if (assumptions.testing.length > 0) {
    sections.push('## Testing Strategy\n' + assumptions.testing.map(a => `- ${a}`).join('\n'));
  }

  return sections.join('\n\n');
}

module.exports = {
  extractAssumptions,
  formatAssumptionsContent,
};
```

- [ ] **Step 2: Test assumption extractor**

```bash
node -e "
const { extractAssumptions, formatAssumptionsContent } = require('./lib/assumption-extractor');

const answers = {
  problem: 'Small restaurants waste thousands monthly on food spoilage',
  northStar: 'Reduce food waste by 50% across restaurant industry',
  vision: 'Every restaurant uses AI to predict spoilage and minimize waste',
  goal: 'Acquire 100 restaurant customers in next 12 months',
  whyUsNow: 'AI technology enables accurate spoilage prediction; restaurant margins are tightening',
};

const assumptions = extractAssumptions(answers);
console.log(formatAssumptionsContent(assumptions));
"
```

Expected: Markdown with market, competitive, execution, business, testing sections.

- [ ] **Step 3: Commit**

```bash
git add .claude/skills/company-profile/lib/assumption-extractor.js
git commit -m "feat: add assumption extraction from company profile answers"
```

---

## Task 4: Create Questions & Prompts Module

**Files:**
- Create: `.claude/skills/company-profile/lib/questions.js`

**Interfaces:**
- Produces: `getCompanyQuestions()` → `{ [section]: { primary, followups } }`
- Produces: `getProductQuestions()` → `{ [section]: { primary, followups } }`

- [ ] **Step 1: Create questions module with all prompts**

```javascript
// .claude/skills/company-profile/lib/questions.js

const COMPANY_QUESTIONS = {
  problem: {
    primary: 'What core problem does your company solve?',
    followups: [
      'Who experiences this problem most acutely?',
      'What\'s the status quo today for these customers?',
      'How urgent/painful is this problem?',
    ],
    context: 'Customer pain point, urgency, scope',
  },
  'north-star': {
    primary: 'What\'s your north star metric or guiding principle?',
    followups: [
      'How does this metric define success?',
      'How do you measure it?',
      'Why this metric specifically?',
    ],
    context: 'Central success metric, strategic anchor',
  },
  vision: {
    primary: 'What does the world look like when you\'ve succeeded?',
    followups: [
      'What changes for customers?',
      'Who benefits most?',
      'What\'s the impact you want to create?',
    ],
    context: 'Long-term aspirational state, impact',
  },
  goal: {
    primary: 'What are you trying to achieve in the next 12-18 months?',
    followups: [
      'How does this ladder up to your vision?',
      'What are key milestones?',
      'What makes this realistic?',
    ],
    context: 'Near-term objectives, milestones',
  },
  'why-us-now': {
    primary: 'Why is your team uniquely positioned to do this? Why now?',
    followups: [
      'What\'s the timing advantage?',
      'What unique insight or experience do you have?',
      'Why couldn\'t someone else do this?',
    ],
    context: 'Founder advantage, market timing, competitive differentiation',
  },
};

const PRODUCT_QUESTIONS = {
  'target-audience': {
    primary: 'Who is the primary customer for this product?',
    followups: [
      'What\'s their biggest pain point related to your product?',
      'How big is this customer segment?',
      'What does a typical customer look like?',
    ],
    context: 'Customer persona, segment sizing, needs',
  },
  solution: {
    primary: 'How does this product solve their problem?',
    followups: [
      'What\'s unique about your approach?',
      'Why not use existing alternatives?',
      'What\'s the core mechanism or workflow?',
    ],
    context: 'Product mechanism, differentiation, why-not-alternatives',
  },
  usp: {
    primary: 'What makes this product different from competitors?',
    followups: [
      'What would make customers choose you over alternatives?',
      'What\'s your defensible advantage?',
      'What\'s hard for competitors to copy?',
    ],
    context: 'Unique selling proposition, defensible moat, key differentiators',
  },
  'market-positioning': {
    primary: 'How should customers perceive this product relative to alternatives?',
    followups: [
      'What market category do you own or want to own?',
      'What\'s your positioning statement?',
      'How does this serve the company\'s north star?',
    ],
    context: 'Category positioning, relationship to company strategy, customer perception',
  },
};

/**
 * Get all company section questions
 * @returns {object} Question set for /init-company
 */
function getCompanyQuestions() {
  return COMPANY_QUESTIONS;
}

/**
 * Get all product section questions
 * @returns {object} Question set for /init-product
 */
function getProductQuestions() {
  return PRODUCT_QUESTIONS;
}

/**
 * Get primary question for a section
 * @param {string} section - Section name
 * @param {string?} productName - Optional product name for context
 * @returns {string} Primary question to ask
 */
function getPrimaryQuestion(section, productName = null) {
  const questions = productName ? PRODUCT_QUESTIONS : COMPANY_QUESTIONS;
  return questions[section]?.primary || '';
}

module.exports = {
  getCompanyQuestions,
  getProductQuestions,
  getPrimaryQuestion,
  COMPANY_QUESTIONS,
  PRODUCT_QUESTIONS,
};
```

- [ ] **Step 2: Commit**

```bash
git add .claude/skills/company-profile/lib/questions.js
git commit -m "feat: add question definitions and prompts for skills"
```

---

## Task 5: Implement `/init-company` Skill

**Files:**
- Create: `.claude/skills/company-profile/init-company.md`

**Interfaces:**
- Consumes: File utilities, gap detector, assumption extractor, questions
- Produces: Company profile files (problem.md, north-star.md, vision.md, goal.md, why-us-now.md, assumptions.md) with YAML frontmatter

- [ ] **Step 1: Create init-company skill with conversation flow**

```markdown
---
name: init-company
description: Initialize company strategy profile by asking adaptive questions about problem, north star, vision, goal, and why us/now. Generates markdown files.
---

# Initialize Company Profile

We're going to deeply articulate your company's strategy. This takes ~10-20 minutes and you'll end up with clear, written answers to:
- What problem do you solve?
- What's your north star?
- What's your vision?
- What's your goal for the next 12-18 months?
- Why are you uniquely positioned? Why now?

Let's start.

## Question 1: Problem Definition

What core problem does your company solve?
```

- [ ] **Step 2: Implement skill logic** (Note: This requires Claude Code skill framework knowledge. For MVP, use conversational pattern with tool calls)

The skill should:
1. Ask primary question
2. Get user response
3. Call gap detector
4. If gaps detected, ask 1-2 follow-ups
5. Store answer
6. Move to next section
7. After all sections: Extract assumptions
8. Show extracted assumptions + ask for additional ones
9. Generate all files
10. Commit to git

For now, create a simplified version that guides the conversation. Full skill implementation happens in Task 6 (Core Logic).

- [ ] **Step 3: Commit skeleton**

```bash
git add .claude/skills/company-profile/init-company.md
git commit -m "feat: add init-company skill skeleton"
```

---

## Task 6: Implement Core Conversation Logic

**Files:**
- Create: `.claude/skills/company-profile/lib/conversation.js`
- Create: `.claude/skills/company-profile/lib/git.js`

**Interfaces:**
- Produces: `runConversationFlow(skillType, context)` → `answers`
- Produces: `commitChanges(files, message)` → void

- [ ] **Step 1: Create conversation orchestration**

```javascript
// .claude/skills/company-profile/lib/conversation.js

const { assessAnswerQuality, getFollowUpQuestions } = require('./gap-detector');
const { getPrimaryQuestion, getCompanyQuestions, getProductQuestions } = require('./questions');

/**
 * Run conversation flow for init-company or init-product
 * @param {string} skillType - 'init-company' or 'init-product'
 * @param {object} context - { productName? }
 * @returns {object} answers - { section: answer }
 */
async function runConversationFlow(skillType, context = {}) {
  const answers = {};
  const isProduct = skillType === 'init-product';
  const questions = isProduct ? getProductQuestions() : getCompanyQuestions();
  const sections = isProduct 
    ? Object.keys(getProductQuestions()) 
    : Object.keys(getCompanyQuestions());

  for (const section of sections) {
    const primaryQ = getPrimaryQuestion(section, context.productName);
    
    // Ask primary question (this is user interaction point)
    // In actual skill implementation, this would be a turn in the conversation
    const answer = await getUserResponse(primaryQ);
    
    // Assess quality
    const { isQualityGood, gaps } = assessAnswerQuality(answer, section);
    
    if (!isQualityGood) {
      // Ask follow-up
      const followUps = getFollowUpQuestions(answer, section);
      const followUpAnswer = await getUserResponse(
        `Got it. Just to clarify: ${followUps[0]}`,
        { previousAnswer: answer }
      );
      answers[section] = `${answer} ${followUpAnswer}`;
    } else {
      answers[section] = answer;
    }
  }

  return answers;
}

/**
 * Placeholder for user interaction (in actual skill, this is Claude's conversation turn)
 * @private
 */
async function getUserResponse(question, context = {}) {
  // In skill implementation, this triggers a user input turn
  return `[User answer to: ${question}]`;
}

module.exports = {
  runConversationFlow,
};
```

- [ ] **Step 2: Create git integration**

```javascript
// .claude/skills/company-profile/lib/git.js

const { execSync } = require('child_process');

/**
 * Commit file changes to git
 * @param {string[]} filePaths - Files to add
 * @param {string} message - Commit message
 */
function commitChanges(filePaths, message) {
  if (filePaths.length === 0) return;

  try {
    // Stage files
    execSync(`git add ${filePaths.map(f => `"${f}"`).join(' ')}`, {
      stdio: 'inherit',
    });

    // Commit
    execSync(`git commit -m "${message}"`, {
      stdio: 'inherit',
    });

    console.log(`✓ Committed: ${message}`);
  } catch (error) {
    console.error('Failed to commit:', error.message);
  }
}

module.exports = {
  commitChanges,
};
```

- [ ] **Step 3: Commit**

```bash
git add .claude/skills/company-profile/lib/conversation.js \
        .claude/skills/company-profile/lib/git.js
git commit -m "feat: add conversation orchestration and git integration"
```

---

## Task 7: Complete `/init-company` Skill Implementation

**Files:**
- Modify: `.claude/skills/company-profile/init-company.md`

**Interfaces:**
- Consumes: All modules from Tasks 1-6
- Produces: 6 company profile files + assumptions.md with YAML frontmatter

- [ ] **Step 1: Implement full init-company conversation**

Create a comprehensive skill that:
1. Greets user
2. Asks 5 company questions in sequence with adaptive follow-ups
3. Collects all answers
4. Extracts assumptions
5. Shows assumptions and asks for additions
6. Creates all files (problem.md, north-star.md, vision.md, goal.md, why-us-now.md, assumptions.md)
7. Suggests adding to market radar
8. Commits changes

```markdown
---
name: init-company
description: Initialize company strategy profile through adaptive questioning. Creates problem.md, north-star.md, vision.md, goal.md, why-us-now.md, assumptions.md.
---

# Initialize Company Profile

We're going to deeply articulate your company's strategy. Answer the following sections honestly and thoroughly — this takes real work, and that's intentional.

When you're done, you'll have clear written answers to guide your company.

---

## Step 1: Problem Definition

**What core problem does your company solve?**

(Describe the customer pain point, who experiences it, and why it matters. ~50+ words.)
```

For full implementation, structure should be:
- 5 consecutive Q&A sections
- After each Q: analyze, conditionally ask follow-up
- After section 5: Extract + show assumptions
- Generate files

(Note: Full implementation requires Claude Code skill-specific syntax; this outline shows the structure)

- [ ] **Step 2: Implement file generation logic**

After collecting all answers:
```javascript
const { writeMarkdownFile, getFilePath } = require('./lib/file-utils');
const { extractAssumptions, formatAssumptionsContent } = require('./lib/assumption-extractor');
const { commitChanges } = require('./lib/git');

const sections = ['problem', 'north-star', 'vision', 'goal', 'why-us-now'];
const filePaths = [];

// Generate company section files
for (const section of sections) {
  const filePath = getFilePath(section);
  const frontmatter = {
    title: getSectionTitle(section),
    section: 'company',
    created: new Date().toISOString().split('T')[0],
    updated: new Date().toISOString().split('T')[0],
    tags: ['company', 'strategic', 'core'],
    depth: 1,
    status: 'initial',
    last_run: '/init-company',
    runs: 1,
    gaps: [],
  };

  const content = `## Definition\n${answers[section]}\n\n## Gaps & Open Questions\n- (Will be populated after deeper sessions)\n`;

  writeMarkdownFile(filePath, frontmatter, content);
  filePaths.push(filePath);
}

// Generate assumptions file
const assumptions = extractAssumptions(answers);
const assumptionsPath = getFilePath('assumptions');
const assumptionsFrontmatter = {
  title: 'Assumptions',
  section: 'company',
  created: new Date().toISOString().split('T')[0],
  updated: new Date().toISOString().split('T')[0],
  tags: ['company', 'strategic', 'testable'],
  depth: 1,
  status: 'initial',
  last_run: '/init-company',
  runs: 1,
  gaps: [],
};

writeMarkdownFile(
  assumptionsPath,
  assumptionsFrontmatter,
  formatAssumptionsContent(assumptions)
);
filePaths.push(assumptionsPath);

// Commit all changes
commitChanges(filePaths, 'init: company profile');
```

- [ ] **Step 3: Test /init-company manually**

```bash
# Create test directory
mkdir -p test-company-profile/company

# Run through conversation (manual test):
# - Answer 5 questions
# - Verify files are created with correct frontmatter/content
# - Verify git commits are made
# - Verify assumptions extracted

# Check generated files:
cat test-company-profile/company/problem.md
cat test-company-profile/company/assumptions.md
git log --oneline | head -1
```

Expected: Files created with YAML frontmatter, assumptions extracted, commit logged.

- [ ] **Step 4: Commit**

```bash
git add .claude/skills/company-profile/init-company.md
git commit -m "feat: complete init-company skill with adaptive questioning and file generation"
```

---

## Task 8: Implement `/improve-company` Skill

**Files:**
- Create: `.claude/skills/company-profile/improve-company.md`

**Interfaces:**
- Consumes: File utilities, gap detector, assumption extractor
- Produces: Updated company profile files with increased depth, committed to git

- [ ] **Step 1: Implement improve-company flow**

Flow:
1. Check: company/ exists (fail if not)
2. Load all 5 company files
3. Display current answers + gaps
4. Ask: "Which section want to deepen? (problem, north-star, vision, goal, why-us-now)"
5. Get user choice
6. Show current answer + identified gaps
7. Ask targeted follow-up questions
8. Update file (append insights, increment depth/runs)
9. Re-analyze assumptions if relevant
10. Update assumptions.md if needed
11. Commit changes

```markdown
---
name: improve-company
description: Deepen existing company profile by revisiting sections and filling identified gaps. Increases depth and refines understanding.
---

# Deepen Company Profile

You've already initialized your company profile. Let's deepen it by revisiting one section and exploring gaps.

Which section would you like to strengthen?

- problem
- north-star
- vision
- goal
- why-us-now
```

- [ ] **Step 2: Implement file update logic**

```javascript
// After getting user choice and new answer:

const { readMarkdownFile, writeMarkdownFile, getFilePath } = require('./lib/file-utils');
const { DEFAULT_FRONTMATTER } = require('./lib/constants');

const filePath = getFilePath(section);
const { frontmatter, content } = readMarkdownFile(filePath);

if (!frontmatter) {
  console.error(`Section ${section} not found. Run /init-company first.`);
  return;
}

// Append new insights
const newContent = `${content}\n\n## Additional Insights (Run ${frontmatter.runs + 1})\n${newAnswer}`;

// Update metadata
frontmatter.updated = new Date().toISOString().split('T')[0];
frontmatter.runs = (frontmatter.runs || 1) + 1;
frontmatter.depth = Math.min(frontmatter.depth + 1, 3);
frontmatter.status = frontmatter.depth >= 2 ? 'iterating' : 'initial';
frontmatter.last_run = '/improve-company';
frontmatter.gaps = getFollowUpQuestions(newAnswer, section);

writeMarkdownFile(filePath, frontmatter, newContent);
commitChanges([filePath], `improve: deepen ${section}`);
```

- [ ] **Step 3: Commit**

```bash
git add .claude/skills/company-profile/improve-company.md
git commit -m "feat: add improve-company skill for deepening existing profiles"
```

---

## Task 9: Implement `/init-product` Skill

**Files:**
- Create: `.claude/skills/company-profile/init-product.md`

**Interfaces:**
- Consumes: All modules, file utilities
- Produces: 4 product profile files (target-audience.md, solution.md, usp.md, market-positioning.md) with references to company files

- [ ] **Step 1: Check prerequisites and implement**

```markdown
---
name: init-product
description: Initialize product profile with adaptive questioning. Creates target-audience.md, solution.md, usp.md, market-positioning.md. Requires /init-company first.
---

# Initialize Product Profile

First, let me check: Does your company profile exist?

[If no: "Run /init-company first to establish company strategy."]
[If yes: Continue...]

What's the product name?

---

## Step 1: Target Audience

Who is the primary customer for this product?
...
```

- [ ] **Step 2: Add product file generation with company references**

```javascript
// After collecting all 4 product answers:

const productSections = ['target-audience', 'solution', 'usp', 'market-positioning'];
const filePaths = [];

for (const section of productSections) {
  const filePath = getFilePath(section, productName);
  const frontmatter = {
    title: getProductSectionTitle(section),
    section: 'product',
    product: productName,
    created: new Date().toISOString().split('T')[0],
    updated: new Date().toISOString().split('T')[0],
    tags: ['product', 'positioning'],
    depth: 1,
    status: 'initial',
    last_run: '/init-product',
    runs: 1,
    gaps: [],
  };

  const content = `## Definition\n${answers[section]}\n\n## Alignment to Company\nThis product serves the company's north star by...\n[See: ../north-star.md]\n`;

  writeMarkdownFile(filePath, frontmatter, content);
  filePaths.push(filePath);
}

commitChanges(filePaths, `init: ${productName} profile`);
```

- [ ] **Step 3: Commit**

```bash
git add .claude/skills/company-profile/init-product.md
git commit -m "feat: add init-product skill with company alignment"
```

---

## Task 10: Implement `/improve-product` Skill

**Files:**
- Create: `.claude/skills/company-profile/improve-product.md`

**Interfaces:**
- Consumes: File utilities, gap detector
- Produces: Updated product profile files with increased depth

- [ ] **Step 1: Implement improve-product**

Follow same pattern as /improve-company but for product files:

```markdown
---
name: improve-product
description: Deepen existing product profile by revisiting sections and filling gaps. Increases product positioning clarity.
---

# Deepen Product Profile

Which product would you like to strengthen?

[List products from company/products/]

---

Which section?
- target-audience
- solution
- usp
- market-positioning
```

- [ ] **Step 2: Update product file logic** (same as Task 8)

- [ ] **Step 3: Commit**

```bash
git add .claude/skills/company-profile/improve-product.md
git commit -m "feat: add improve-product skill"
```

---

## Task 11: Manual End-to-End Testing

**Files:**
- None (testing only)

**Testing Checklist:**

- [ ] **Step 1: Test /init-company flow**

1. Run `/init-company` in a test repo
2. Answer all 5 questions (provide detailed answers)
3. Verify:
   - All 6 files created (problem.md, north-star.md, vision.md, goal.md, why-us-now.md, assumptions.md)
   - YAML frontmatter present with correct metadata
   - Assumptions extracted from answers
   - Git commit logged with "init: company profile" message
   - Files readable as markdown

```bash
cd test-company-profile
ls -la company/
cat company/problem.md
git log --oneline | head -1
```

- [ ] **Step 2: Test /improve-company flow**

1. Run `/improve-company`
2. Select a section to deepen
3. Provide deeper answer
4. Verify:
   - File updated with new insights
   - Depth incremented (check frontmatter)
   - Runs counter incremented
   - Gaps updated
   - Commit logged with "improve: deepen {section}" message

- [ ] **Step 3: Test /init-product flow**

1. Run `/init-product product-alpha`
2. Answer all 4 product questions
3. Verify:
   - Product directory created: `company/products/product-alpha/`
   - 4 files created with correct frontmatter
   - Files reference company north-star/vision
   - Git commit logged

```bash
ls -la company/products/product-alpha/
cat company/products/product-alpha/target-audience.md
```

- [ ] **Step 4: Test /improve-product flow**

1. Run `/improve-product product-alpha`
2. Select product and section to deepen
3. Verify same behavior as /improve-company

- [ ] **Step 5: Test error handling**

1. Run `/improve-company` with no company/ present → Should fail gracefully with error message
2. Run `/init-product` with no company/ → Should fail gracefully
3. Run `/improve-product` for non-existent product → Should fail gracefully

- [ ] **Step 6: Test market radar addition**

1. After `/init-company`, answer "yes" to add market radar
2. Provide competitor name and details
3. Verify: `company/radar/{competitor-name}.md` created with correct tags

- [ ] **Step 7: Verify git history**

```bash
git log --oneline
# Should show:
# - init: company profile
# - improve: deepen problem (or other section)
# - init: product-alpha profile
# - improve: deepen product-alpha solution (etc.)
```

---

## Task 12: Documentation & Final Commit

**Files:**
- Create: `.claude/skills/company-profile/README.md`

- [ ] **Step 1: Create skill documentation**

```markdown
# Company Profile Initiative Skills

Four Claude Code superpowers skills for capturing company strategy and product positioning.

## Skills

### /init-company
Initialize company-wide strategic profile. Asks adaptive questions about:
- Problem Definition
- North Star
- Vision
- Goal (12-18 months)
- Why Us & Why Now

Creates 6 markdown files in `company/` with YAML frontmatter.

**Prerequisite:** None (first skill to run)

### /improve-company
Deepen existing company profile. Revisit any section to fill identified gaps and increase depth.

**Prerequisite:** /init-company must have been run first

### /init-product <product-name>
Initialize product-specific positioning. Asks adaptive questions about:
- Target Audience
- Solution
- USP (Unique Selling Proposition)
- Market Positioning

Creates 4 markdown files in `company/products/{product-name}/`.

**Prerequisite:** Company profile must exist

### /improve-product <product-name>
Deepen existing product profile. Revisit sections to fill gaps and increase clarity.

**Prerequisite:** Product profile must exist

## File Structure

```
company/
├── problem.md
├── north-star.md
├── vision.md
├── goal.md
├── why-us-now.md
├── assumptions.md
├── radar/
│   ├── {competitor}.md
│   └── {trend}.md
└── products/
    └── {product-name}/
        ├── target-audience.md
        ├── solution.md
        ├── usp.md
        └── market-positioning.md
```

## YAML Frontmatter

All files include metadata:
- `depth` (1-3): Exploration level
- `status`: initial | iterating | mature
- `runs`: Count of skill invocations
- `gaps`: Identified follow-up questions
- `tags`: Categorical labels

## Usage

```bash
# First time: Initialize company profile
/init-company

# Add a product
/init-product acme-crm

# Deepen any section later
/improve-company
/improve-product acme-crm
```

## Implementation Details

### Modules

- `lib/file-utils.js`: Read/write markdown + YAML
- `lib/gap-detector.js`: Assess answer quality, suggest follow-ups
- `lib/assumption-extractor.js`: Extract implicit assumptions
- `lib/questions.js`: Question definitions
- `lib/conversation.js`: Orchestrate Q&A flow
- `lib/git.js`: Commit changes

### Adaptive Questioning

Each section uses heuristics to detect answer quality:
- Minimum length check
- Keyword presence checks
- Specificity validation

If gaps detected, skill asks 1-2 follow-up questions before moving to next section.

### Assumption Extraction

After company questions, system analyzes answers and extracts:
- Market assumptions
- Competitive assumptions
- Execution assumptions
- Business assumptions
- Testing strategy

User can add/refine before assumptions.md is finalized.

## Testing

See Task 11 for comprehensive testing checklist.

## Future Phases

- Phase 2: Market research, financials, competitor analysis skills
- Phase 2: Generation skills (/generate-pitch-deck, /generate-recruiting-docs)
- Phase 2: Querying skills (/company-summary, /product-comparison)
```

- [ ] **Step 2: Commit final changes**

```bash
git add .claude/skills/company-profile/README.md
git commit -m "docs: add comprehensive skill documentation"
```

---

## Summary

**4 skills created:**
- `/init-company` — Initialize company profile (6 files)
- `/improve-company` — Deepen company profile
- `/init-product <name>` — Initialize product profile (4 files)
- `/improve-product <name>` — Deepen product profile

**6 utility modules:**
- file-utils.js, gap-detector.js, assumption-extractor.js, questions.js, conversation.js, git.js

**MVP complete:** All skills functional, tested, documented, and committed to git.

**Next:** Phase 2 planning for market research, financials, and generation skills.
