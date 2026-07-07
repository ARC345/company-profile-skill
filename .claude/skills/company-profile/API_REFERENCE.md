# API Reference: Company Profile Plugin

Complete API documentation for all exported functions in the company profile plugin.

## Table of Contents

1. [Orchestration Functions](#orchestration-functions)
2. [Conversation Functions](#conversation-functions)
3. [File I/O Functions](#file-io-functions)
4. [Assumptions Functions](#assumptions-functions)
5. [Gap Detection Functions](#gap-detection-functions)
6. [Git Functions](#git-functions)
7. [Utility Functions](#utility-functions)

---

## Orchestration Functions

Orchestration functions manage end-to-end workflows. Located in `lib/orchestrate.js`.

### `initCompanyProfile(options)`

Initialize company profile with 6 markdown files containing strategic answers.

**Signature:**
```javascript
async function initCompanyProfile(options = {})
```

**Parameters:**
```javascript
{
  // Optional: Pre-filled answers (for testing/automation)
  userAnswers: {
    problem: string,
    'north-star': string,
    vision: string,
    goal: string,
    'why-us-now': string
  },
  
  // Optional: Additional assumptions to include
  additionalAssumptions: {
    market: string[],
    competitive: string[],
    execution: string[],
    business: string[],
    testing: string[]
  },
  
  // Optional: Dry run without file creation
  dryRun: boolean
}
```

**Returns:**
```javascript
Promise<{
  status: 'success' | 'error' | 'warning',
  message: string,
  filesCreated: string[],        // File paths created
  assumptionsExtracted: number,   // Count of extracted assumptions
}>
```

**Example:**
```javascript
const result = await initCompanyProfile({
  userAnswers: {
    problem: 'Teams waste time on documentation',
    'north-star': 'AI-powered developer tools',
    vision: 'AI handles routine work',
    goal: '100k active users in 12 months',
    'why-us-now': 'LLMs ready, market timing perfect'
  }
});

if (result.status === 'success') {
  console.log(`Created ${result.filesCreated.length} files`);
  console.log(`Extracted ${result.assumptionsExtracted} assumptions`);
}
```

**Error Cases:**
- Not a git repository → `status: 'error'` with message "Not a git repository"
- Git commit fails → `status: 'warning'` with message about git failure

---

### `initProductProfile(productName, options)`

Create product profile with 4 section files aligned to company strategy.

**Signature:**
```javascript
async function initProductProfile(productName, options = {})
```

**Parameters:**
```javascript
productName: string,  // Product identifier (alphanumeric + hyphens)

{
  // Optional: Pre-filled answers
  userAnswers: {
    'target-audience': string,
    solution: string,
    usp: string,
    'market-positioning': string
  },
  
  // Optional: Additional assumptions
  additionalAssumptions: {
    market: string[],
    competitive: string[],
    execution: string[],
    business: string[],
    testing: string[]
  },
  
  // Optional: Dry run mode
  dryRun: boolean
}
```

**Returns:**
```javascript
Promise<{
  status: 'success' | 'error' | 'warning',
  message: string,
  filesCreated: string[],
  assumptionsExtracted: number,
}>
```

**File Structure Created:**
```
company/products/{productName}/
├── target-audience.md
├── solution.md
├── usp.md
├── market-positioning.md
└── assumptions.md
```

**Example:**
```javascript
const result = await initProductProfile('product-alpha', {
  userAnswers: {
    'target-audience': 'Enterprise developers',
    solution: 'AI code completion',
    usp: 'Best accuracy for enterprise codebases',
    'market-positioning': 'Premium enterprise tier'
  }
});

console.log(result.message);  // "Successfully initialized product profile"
```

**Notes:**
- Product name becomes directory name; must be alphanumeric + hyphens
- Files include "Alignment to Company Strategy" section
- Product can be created independently of company profile

---

### `improveCompanyProfile(section, newAnswer, options)`

Deepen a company profile section with additional insights.

**Signature:**
```javascript
async function improveCompanyProfile(section, newAnswer, options = {})
```

**Parameters:**
```javascript
section: 'problem' | 'north-star' | 'vision' | 'goal' | 'why-us-now',

newAnswer: string,  // Additional insights (min 20 characters)

{
  dryRun: boolean  // Optional: Test without committing
}
```

**Returns:**
```javascript
Promise<{
  status: 'success' | 'error',
  message: string,
  filesUpdated: string[],     // File path(s) updated
  newDepth: number | null,    // 1, 2, or 3 (null on error)
}>
```

**File Modifications:**
- Appends "## Additional Insights (Run N)" section
- Preserves original content above
- Re-analyzes gaps with combined answer
- Updates metadata: runs +1, depth +1 (capped at 3)

**Example:**
```javascript
const result = await improveCompanyProfile(
  'problem',
  'Additionally, distributed teams struggle with knowledge sharing and documentation maintenance.'
);

if (result.status === 'success') {
  console.log(`Deepened to depth ${result.newDepth}`);
  // Depth progresses: 1 (initial) → 2 (considered) → 3 (mature)
}
```

**Error Cases:**
- Company profile not initialized → "Company profile does not exist. Run /init-company first."
- Invalid section → "Invalid section: X. Valid options: problem, north-star, vision, goal, why-us-now"
- File not found → "Section file not found: company/X.md"
- Answer too short → "Answer must be at least 20 characters"

**Metadata Updates:**
```yaml
Before:
  runs: 1
  depth: 1
  status: initial
  updated: 2026-07-07
  gaps: [list of gaps]

After:
  runs: 2
  depth: 2
  status: iterating
  updated: 2026-07-08
  gaps: [updated gaps based on deeper answer]
```

---

### `improveProductProfile(productName, section, newAnswer, options)`

Deepen a product profile section with additional insights.

**Signature:**
```javascript
async function improveProductProfile(productName, section, newAnswer, options = {})
```

**Parameters:**
```javascript
productName: string,  // Product identifier

section: 'target-audience' | 'solution' | 'usp' | 'market-positioning',

newAnswer: string,  // Additional insights (min 20 characters)

{
  dryRun: boolean  // Optional: Test without committing
}
```

**Returns:**
```javascript
Promise<{
  status: 'success' | 'error',
  message: string,
  filesUpdated: string[],
  newDepth: number | null,
}>
```

**Example:**
```javascript
const result = await improveProductProfile(
  'product-alpha',
  'solution',
  'Advanced context-aware completion using company-specific codebase analysis and patterns.'
);

if (result.status === 'success') {
  console.log(`Product solution now at depth ${result.newDepth}`);
}
```

**Error Cases:**
- Product not found → "Product 'name' does not exist. Create with /init-product first."
- Invalid section → "Invalid section: X. Valid options: target-audience, solution, usp, market-positioning"
- Insufficient answer → "Answer must be at least 20 characters"

---

## Conversation Functions

User interaction and validation. Located in `lib/conversation.js`.

### `runConversationFlow(skillType)`

Execute the full question sequence for a skill.

**Signature:**
```javascript
async function runConversationFlow(skillType)
```

**Parameters:**
```javascript
skillType: 'init-company' | 'init-product'
```

**Returns:**
```javascript
Promise<{
  problem: string,              // Company only
  'north-star': string,         // Company only
  vision: string,               // Company only
  goal: string,                 // Company only
  'why-us-now': string,         // Company only
  'target-audience': string,    // Product only
  solution: string,             // Product only
  usp: string,                  // Product only
  'market-positioning': string, // Product only
  productName: string           // Product only
}>
```

**Example:**
```javascript
const answers = await runConversationFlow('init-company');
// User sees 5 prompts and provides answers
// Returns object with all 5 answers
```

**Behavior:**
- Prompts user with sequential questions
- Displays progress (Question N/M)
- Validates each answer before accepting
- Retries on validation failure
- Returns complete answer object

---

### `askQuestion(prompt)`

Prompt user for input.

**Signature:**
```javascript
async function askQuestion(prompt)
```

**Parameters:**
```javascript
prompt: string  // Question to display
```

**Returns:**
```javascript
Promise<string>  // User's response
```

**Example:**
```javascript
const answer = await askQuestion('What problem are you solving?');
console.log(answer);  // User's typed response
```

---

### `validateAnswer(answer)`

Validate answer quality and format.

**Signature:**
```javascript
function validateAnswer(answer)
```

**Parameters:**
```javascript
answer: string
```

**Returns:**
```javascript
{
  isValid: boolean,
  error: string | null  // Error message if invalid
}
```

**Validation Rules:**
- Must be a string
- Must not be empty
- Must be at least 20 characters
- Must not exceed 5000 characters

**Example:**
```javascript
const validation = validateAnswer('Too short');
// { isValid: false, error: 'Answer must be at least 20 characters' }

const validation = validateAnswer('This is a comprehensive answer to the question asked.');
// { isValid: true, error: null }
```

---

### `getQuestionSet(skillType)`

Retrieve questions for a skill type.

**Signature:**
```javascript
function getQuestionSet(skillType)
```

**Parameters:**
```javascript
skillType: 'init-company' | 'init-product'
```

**Returns:**
```javascript
string[]  // Array of question prompts
```

**Example:**
```javascript
const questions = getQuestionSet('init-company');
// [
//   'What problem are you solving?',
//   'What is your north star metric?',
//   'What is your vision for the world?',
//   'What is your specific goal for the next 12 months?',
//   'Why your company and why now?'
// ]
```

---

## File I/O Functions

File system operations and YAML handling. Located in `lib/file-utils.js`.

### `writeMarkdownFile(filePath, frontmatter, content)`

Write markdown file with YAML frontmatter.

**Signature:**
```javascript
function writeMarkdownFile(filePath, frontmatter, content)
```

**Parameters:**
```javascript
filePath: string,  // Absolute file path

frontmatter: object,  // YAML frontmatter object
{
  title: string,
  section: 'company' | 'product',
  product?: string,
  created: string,        // YYYY-MM-DD
  updated: string,        // YYYY-MM-DD
  tags: string[],
  depth: number,
  status: string,
  last_run: string,
  runs: number,
  gaps: string[]
},

content: string  // Markdown content
```

**Returns:**
```javascript
void  // Throws on error
```

**File Format Output:**
```markdown
---
title: Title
section: company
created: 2026-07-07
updated: 2026-07-07
tags:
  - company
  - strategic
depth: 1
status: initial
last_run: /init-company
runs: 1
gaps:
  - Gap 1
---

## Definition
Content here
```

**Example:**
```javascript
writeMarkdownFile(
  'company/problem.md',
  {
    title: 'Problem Definition',
    section: 'company',
    created: '2026-07-07',
    updated: '2026-07-07',
    tags: ['company', 'strategic'],
    depth: 1,
    status: 'initial',
    last_run: '/init-company',
    runs: 1,
    gaps: ['Who specifically?', 'How big is this?']
  },
  '## Definition\nTeams waste time on documentation'
);
```

---

### `readMarkdownFile(filePath)`

Read and parse markdown file with YAML frontmatter.

**Signature:**
```javascript
function readMarkdownFile(filePath)
```

**Parameters:**
```javascript
filePath: string  // Absolute file path
```

**Returns:**
```javascript
{
  exists: boolean,
  frontmatter: object | null,  // Parsed YAML
  content: string,              // Content without frontmatter
  raw: string                   // Raw file content
}
```

**Example:**
```javascript
const file = readMarkdownFile('company/problem.md');
if (file.exists) {
  console.log(file.frontmatter.title);  // "Problem Definition"
  console.log(file.content);             // Content section
  console.log(file.frontmatter.runs);   // 2
}
```

---

### `getFilePath(section, productName)`

Generate correct file path for section.

**Signature:**
```javascript
function getFilePath(section, productName)
```

**Parameters:**
```javascript
section: string,      // Section identifier
productName: string | null  // Product name (null for company)
```

**Returns:**
```javascript
string  // Absolute file path
```

**Path Generation:**
```javascript
getFilePath('problem', null)
// 'company/problem.md'

getFilePath('solution', 'product-alpha')
// 'company/products/product-alpha/solution.md'

getFilePath('assumptions', 'product-beta')
// 'company/products/product-beta/assumptions.md'
```

---

### `companyExists()`

Check if company profile has been initialized.

**Signature:**
```javascript
function companyExists()
```

**Returns:**
```javascript
boolean
```

**Implementation:**
Checks if `company/` directory exists and contains required files.

---

### `productExists(productName)`

Check if product profile exists.

**Signature:**
```javascript
function productExists(productName)
```

**Parameters:**
```javascript
productName: string
```

**Returns:**
```javascript
boolean
```

**Implementation:**
Checks if `company/products/{productName}/` directory exists.

---

## Assumptions Functions

Automatic assumption extraction and analysis. Located in `lib/assumption-extractor.js`.

### `extractAssumptions(answers)`

Extract assumptions from all answers.

**Signature:**
```javascript
function extractAssumptions(answers)
```

**Parameters:**
```javascript
answers: object  // Answers from conversation
{
  problem: string,
  'north-star': string,
  vision: string,
  goal: string,
  'why-us-now': string
}
```

**Returns:**
```javascript
{
  market: string[],
  competitive: string[],
  execution: string[],
  business: string[],
  testing: string[]
}
```

**Example:**
```javascript
const assumptions = extractAssumptions({
  problem: 'Teams waste 10 hours/week on documentation',
  'north-star': 'Reduce documentation time by 80%',
  vision: 'AI handles all routine documentation',
  goal: '100k users in 12 months',
  'why-us-now': 'LLM models are mature'
});

// Returns:
// {
//   market: [
//     'Assumes documentation is major time sink',
//     'Assumes market will adopt AI solutions'
//   ],
//   competitive: ['Assumes existing tools inadequate'],
//   execution: ['Assumes can build 80% reduction'],
//   business: ['Assumes 100k users economically viable'],
//   testing: ['Assumes can measure time savings']
// }
```

---

### `extractAssumptionsFromAnswer(answer, section)`

Extract assumptions from single answer.

**Signature:**
```javascript
function extractAssumptionsFromAnswer(answer, section)
```

**Parameters:**
```javascript
answer: string,                    // User's answer
section: 'problem' | 'north-star' | 'vision' | 'goal' | 'why-us-now'
```

**Returns:**
```javascript
{
  market: string[],
  competitive: string[],
  execution: string[],
  business: string[],
  testing: string[]
}
```

**Example:**
```javascript
const assumptions = extractAssumptionsFromAnswer(
  'Teams waste 10 hours/week on documentation',
  'problem'
);
```

---

### `formatAssumptionsContent(assumptions)`

Format assumptions for markdown file.

**Signature:**
```javascript
function formatAssumptionsContent(assumptions)
```

**Parameters:**
```javascript
assumptions: object
{
  market: string[],
  competitive: string[],
  execution: string[],
  business: string[],
  testing: string[]
}
```

**Returns:**
```javascript
string  // Markdown content
```

**Output Format:**
```markdown
## Market Assumptions
- Assumption 1
- Assumption 2

## Competitive Assumptions
- Assumption 1

## Execution Assumptions
- Assumption 1

## Business Assumptions
- Assumption 1

## Testing Assumptions
- Assumption 1
```

---

## Gap Detection Functions

Follow-up question generation. Located in `lib/gap-detector.js`.

### `getFollowUpQuestions(answer, section)`

Generate follow-up questions for incomplete thinking.

**Signature:**
```javascript
function getFollowUpQuestions(answer, section)
```

**Parameters:**
```javascript
answer: string,                    // User's answer
section: 'problem' | 'north-star' | 'vision' | 'goal' | 'why-us-now'
```

**Returns:**
```javascript
string[]  // Array of follow-up questions
```

**Example:**
```javascript
const gaps = getFollowUpQuestions(
  'Teams waste time on documentation',
  'problem'
);

// Returns:
// [
//   'Who specifically experiences this problem?',
//   'What makes this a real problem?',
//   'What\'s the current state/status quo?'
// ]
```

**Gap Generation by Section:**

**Problem Section:**
- Looks for: specific users, magnitude, current state
- Example gaps: "Who? How much? Current situation?"

**North Star Section:**
- Looks for: measurability, validation, success criteria
- Example gaps: "How measured? How validated?"

**Vision Section:**
- Looks for: timeline, realism, alignment
- Example gaps: "Timeline? How realistic?"

**Goal Section:**
- Looks for: measurability, timeline, achievability
- Example gaps: "Specific metric? Timeline? Achievable?"

**Why Us Now Section:**
- Looks for: evidence, competitive advantage, timeliness
- Example gaps: "Market signals? Competitive advantage?"

---

### `detectGaps(answer, section)`

Internal gap detection analysis.

**Signature:**
```javascript
function detectGaps(answer, section)
```

**Parameters:**
```javascript
answer: string,
section: string
```

**Returns:**
```javascript
string[]  // Array of gap descriptions
```

---

## Git Functions

Git repository operations. Located in `lib/git.js`.

### `verifyGitRepo()`

Check if current directory is a git repository.

**Signature:**
```javascript
function verifyGitRepo()
```

**Returns:**
```javascript
{
  isGitRepo: boolean,
  gitDir: string | null,  // .git directory path
  error: string | null
}
```

**Example:**
```javascript
const check = verifyGitRepo();
if (!check.isGitRepo) {
  console.log('Not a git repository. Run "git init" first.');
}
```

---

### `commitChanges(filePaths, message)`

Create atomic git commit for files.

**Signature:**
```javascript
function commitChanges(filePaths, message)
```

**Parameters:**
```javascript
filePaths: string[],  // Array of file paths to commit
message: string       // Commit message
```

**Returns:**
```javascript
{
  success: boolean,
  message: string,
  hash: string | null
}
```

**Example:**
```javascript
const result = commitChanges(
  [
    'company/problem.md',
    'company/north-star.md',
    'company/vision.md',
    'company/goal.md',
    'company/why-us-now.md',
    'company/assumptions.md'
  ],
  'init: company profile'
);

if (result.success) {
  console.log(`Commit ${result.hash}: ${message}`);
}
```

**Commit Message Convention:**
- Init commits: `init: {company|product-name} profile`
- Improve commits: `improve: deepen {section}`

---

### `getGitStatus()`

Get current git status.

**Signature:**
```javascript
function getGitStatus()
```

**Returns:**
```javascript
{
  isDirty: boolean,
  untracked: string[],
  modified: string[],
  staged: string[]
}
```

---

## Utility Functions

### Configuration Constants

Located in `lib/constants.js`:

```javascript
// Company profile sections
COMPANY_SECTIONS = [
  'problem',
  'north-star',
  'vision',
  'goal',
  'why-us-now'
];

// Product profile sections
PRODUCT_SECTIONS = [
  'target-audience',
  'solution',
  'usp',
  'market-positioning'
];

// Section display titles
SECTION_TITLES = {
  problem: 'Problem Definition',
  'north-star': 'North Star',
  vision: 'Vision',
  goal: 'Goal',
  'why-us-now': 'Why Us & Why Now',
  assumptions: 'Assumptions'
};

PRODUCT_SECTION_TITLES = {
  'target-audience': 'Target Audience',
  solution: 'Solution',
  usp: 'Unique Selling Proposition',
  'market-positioning': 'Market Positioning',
  assumptions: 'Assumptions'
};
```

---

## Usage Patterns

### Pattern 1: Complete Initialization

```javascript
const orchestrate = require('./lib/orchestrate');

// User runs /init-company
const result = await orchestrate.initCompanyProfile();

if (result.status === 'success') {
  console.log(`Created ${result.filesCreated.length} files`);
  console.log(`Extracted ${result.assumptionsExtracted} assumptions`);
  console.log(`Git commit created`);
}
```

### Pattern 2: Iterative Deepening

```javascript
// User runs /improve-company, selects "problem"
const result = await orchestrate.improveCompanyProfile(
  'problem',
  'Additional context about the problem'
);

if (result.status === 'success') {
  console.log(`Now at depth ${result.newDepth}`);
  // Progress: 1 (initial) → 2 (considered) → 3 (mature)
}
```

### Pattern 3: Testing with Dry Run

```javascript
// Test workflow without creating files
const result = await orchestrate.initCompanyProfile({
  userAnswers: { /* ... */ },
  dryRun: true  // No files created, no git commit
});

// Verify result without side effects
assert(result.status === 'success');
assert(result.filesCreated.length === 6);
```

### Pattern 4: Programmatic Usage

```javascript
const fs = require('fs');
const { readMarkdownFile, writeMarkdownFile } = require('./lib/file-utils');
const { extractAssumptions } = require('./lib/assumption-extractor');

// Read existing file
const { frontmatter, content } = readMarkdownFile('company/problem.md');

// Modify metadata
frontmatter.depth = 2;
frontmatter.runs = 2;

// Write updated file
writeMarkdownFile('company/problem.md', frontmatter, content);
```

---

## Error Codes & Messages

All functions return or throw errors with these standard messages:

| Error | Message | Resolution |
|-------|---------|-----------|
| `NOT_GIT_REPO` | "Not a git repository" | Run `git init` first |
| `COMPANY_NOT_FOUND` | "Company profile does not exist" | Run `/init-company` first |
| `PRODUCT_NOT_FOUND` | "Product '{name}' does not exist" | Run `/init-product {name}` first |
| `INVALID_SECTION` | "Invalid section: X" | Use valid section name |
| `INVALID_ANSWER` | "Answer must be at least 20 characters" | Provide longer answer |
| `FILE_NOT_FOUND` | "Section file not found" | Verify initialization completed |
| `GIT_COMMIT_FAILED` | "Git commit failed: [details]" | Check git status |

---

## Version & Compatibility

- **Plugin Version:** 1.0.0
- **Node Version:** 14+
- **Dependencies:** js-yaml 4.1.0+
- **Test Framework:** Jest 29.0.0+

---

## Testing API

See [TESTING.md](./TESTING.md) for test function signatures and testing patterns.
