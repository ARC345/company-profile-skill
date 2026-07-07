/**
 * Orchestration layer for init-company and init-product workflows
 * Manages end-to-end flow: conversation -> assumptions -> file generation -> commit
 */

const { runConversationFlow } = require('./conversation');
const { extractAssumptions, formatAssumptionsContent } = require('./assumption-extractor');
const { writeMarkdownFile, getFilePath } = require('./file-utils');
const { commitChanges, verifyGitRepo } = require('./git');
const { COMPANY_SECTIONS, SECTION_TITLES, PRODUCT_SECTION_TITLES } = require('./constants');
const { getFollowUpQuestions } = require('./gap-detector');

/**
 * Execute full init-company workflow:
 * 1. Run conversation flow (5 questions)
 * 2. Extract assumptions from answers
 * 3. Display assumptions (and optionally merge with user additions)
 * 4. Generate all 6 markdown files (5 sections + assumptions)
 * 5. Commit changes to git
 * 6. Return success status
 *
 * @param {string} skillType - 'init-company' or 'init-product'
 * @param {object} options - { userAnswers?: object, additionalAssumptions?: object, dryRun?: boolean }
 * @returns {Promise<object>} { status, filesCreated, assumptionsExtracted, message }
 */
async function initProfileWorkflow(skillType = 'init-company', options = {}) {
  const { userAnswers = null, additionalAssumptions = {}, dryRun = false } = options;

  // Step 1: Verify git repo exists
  const gitCheck = verifyGitRepo();
  if (!gitCheck.isGitRepo && !dryRun) {
    return {
      status: 'error',
      message: 'Not a git repository. Please run "git init" first.',
      filesCreated: [],
      assumptionsExtracted: 0,
    };
  }

  // Step 2: Run conversation flow (get actual answers)
  const answers = userAnswers || (await runConversationFlow(skillType));

  // Step 3: Extract assumptions from answers
  const baseAssumptions = extractAssumptions(answers);

  // Merge with any additional assumptions provided
  const allAssumptions = {
    market: [...(baseAssumptions.market || []), ...(additionalAssumptions.market || [])],
    competitive: [
      ...(baseAssumptions.competitive || []),
      ...(additionalAssumptions.competitive || []),
    ],
    execution: [...(baseAssumptions.execution || []), ...(additionalAssumptions.execution || [])],
    business: [...(baseAssumptions.business || []), ...(additionalAssumptions.business || [])],
    testing: [...(baseAssumptions.testing || []), ...(additionalAssumptions.testing || [])],
  };

  // Step 4: Generate all markdown files
  const filesToCommit = [];
  const isProduct = skillType === 'init-product';
  const productName = isProduct && answers.productName ? answers.productName : null;

  // Get the correct sections to process
  const sectionsToProcess = isProduct
    ? Object.keys(answers).filter(key => key !== 'productName')
    : COMPANY_SECTIONS;

  for (const section of sectionsToProcess) {
    const answer = answers[section];
    if (!answer) continue;

    const filePath = getFilePath(section, productName);

    // Build frontmatter with metadata
    const titleLookup = isProduct ? PRODUCT_SECTION_TITLES : SECTION_TITLES;
    const frontmatter = {
      title: titleLookup[section] || section,
      section: isProduct ? 'product' : 'company',
      ...(isProduct && { product: productName }),
      created: new Date().toISOString().split('T')[0],
      updated: new Date().toISOString().split('T')[0],
      tags: isProduct ? ['product', 'strategic'] : ['company', 'strategic', 'core'],
      depth: 1,
      status: 'initial',
      last_run: skillType,
      runs: 1,
      gaps: getFollowUpQuestions(answer, section),
    };

    // Build content with definition and gaps
    const gaps = getFollowUpQuestions(answer, section);
    const gapsSection =
      gaps.length > 0
        ? '\n\n## Gaps & Open Questions\n' + gaps.map(g => `- ${g}`).join('\n')
        : '\n\n## Gaps & Open Questions\n(None identified - answer quality is good)';

    // Add alignment section for products
    const alignmentSection = isProduct
      ? '\n\n## Alignment to Company Strategy\nThis product serves the company\'s north star (see: ../north-star.md) and enables the vision (see: ../vision.md).'
      : '';

    const content = `## Definition\n${answer}${alignmentSection}${gapsSection}`;

    // Write file
    if (!dryRun) {
      writeMarkdownFile(filePath, frontmatter, content);
    }
    filesToCommit.push(filePath);
  }

  // Step 5: Generate assumptions file
  const assumptionsPath = getFilePath('assumptions', productName);
  const assumptionsFrontmatter = {
    title: 'Assumptions',
    section: 'company',
    created: new Date().toISOString().split('T')[0],
    updated: new Date().toISOString().split('T')[0],
    tags: ['company', 'assumptions', 'strategic'],
    depth: 2,
    status: 'active',
    last_run: skillType,
    runs: 1,
  };

  const assumptionsContent = formatAssumptionsContent(allAssumptions);

  if (!dryRun) {
    writeMarkdownFile(assumptionsPath, assumptionsFrontmatter, assumptionsContent);
  }
  filesToCommit.push(assumptionsPath);

  // Step 6: Commit to git
  let commitResult = { success: true };
  if (!dryRun && filesToCommit.length > 0) {
    const commitMessage = isProduct ? `init: ${productName} profile` : 'init: company profile';
    commitResult = commitChanges(filesToCommit, commitMessage);
  }

  // Step 7: Return success status
  if (dryRun) {
    return {
      status: 'success',
      message: '[DRY RUN] Would create files and commit',
      filesCreated: filesToCommit,
      assumptionsExtracted: Object.values(allAssumptions).reduce((sum, arr) => sum + arr.length, 0),
    };
  }

  if (!commitResult.success) {
    return {
      status: 'warning',
      message: `Files created but git commit failed: ${commitResult.message}`,
      filesCreated: filesToCommit,
      assumptionsExtracted: Object.values(allAssumptions).reduce((sum, arr) => sum + arr.length, 0),
    };
  }

  return {
    status: 'success',
    message: `Successfully initialized ${skillType === 'init-company' ? 'company' : 'product'} profile`,
    filesCreated: filesToCommit,
    assumptionsExtracted: Object.values(allAssumptions).reduce((sum, arr) => sum + arr.length, 0),
  };
}

/**
 * Initialize company profile - convenience wrapper
 * @param {object} options - { userAnswers?, additionalAssumptions?, dryRun? }
 * @returns {Promise<object>} Workflow result
 */
async function initCompanyProfile(options = {}) {
  return initProfileWorkflow('init-company', options);
}

/**
 * Initialize product profile - convenience wrapper
 * @param {string} productName - Name of product
 * @param {object} options - { userAnswers?, additionalAssumptions?, dryRun? }
 * @returns {Promise<object>} Workflow result
 */
async function initProductProfile(productName, options = {}) {
  return initProfileWorkflow('init-product', {
    ...options,
    userAnswers: options.userAnswers
      ? { ...options.userAnswers, productName }
      : { productName },
  });
}

/**
 * Improve company profile by deepening a specific section
 * Reads existing section file, appends new insights, updates metadata
 *
 * @param {string} section - Section to improve (problem, north-star, vision, goal, why-us-now)
 * @param {string} newAnswer - New insights/answer from user
 * @param {object} options - { dryRun?: boolean }
 * @returns {Promise<object>} { status, filesUpdated, message, newDepth }
 */
async function improveCompanyProfile(section, newAnswer, options = {}) {
  const { dryRun = false } = options;

  // Validate section
  if (!COMPANY_SECTIONS.includes(section)) {
    return {
      status: 'error',
      message: `Invalid section: ${section}. Valid options: ${COMPANY_SECTIONS.join(', ')}`,
      filesUpdated: [],
      newDepth: null,
    };
  }

  // Check if company exists
  const { companyExists } = require('./file-utils');
  if (!companyExists()) {
    return {
      status: 'error',
      message: 'Company profile does not exist. Run /init-company first.',
      filesUpdated: [],
      newDepth: null,
    };
  }

  const { readMarkdownFile, writeMarkdownFile, getFilePath } = require('./file-utils');

  // Read existing file
  const filePath = getFilePath(section, null);
  const { frontmatter, content, exists } = readMarkdownFile(filePath);

  if (!exists) {
    return {
      status: 'error',
      message: `Section file not found: ${filePath}. Run /init-company first.`,
      filesUpdated: [],
      newDepth: null,
    };
  }

  // Validate new answer
  const { validateAnswer } = require('./conversation');
  const validation = validateAnswer(newAnswer);
  if (!validation.isValid) {
    return {
      status: 'error',
      message: `Invalid answer: ${validation.error}`,
      filesUpdated: [],
      newDepth: null,
    };
  }

  // Parse and update frontmatter
  const currentRuns = frontmatter.runs || 1;
  const currentDepth = Math.min((frontmatter.depth || 1) + 1, 3);
  const updatedDate = new Date().toISOString().split('T')[0];

  // Combine original content with new insights
  const originalContent = content;
  const newContentSection = `## Additional Insights (Run ${currentRuns + 1})\n${newAnswer}`;

  // Combine full answer for gap detection
  const combinedAnswer = `${originalContent}\n\n${newAnswer}`;

  // Re-analyze gaps
  const gaps = getFollowUpQuestions(combinedAnswer, section);

  // Update frontmatter
  const updatedFrontmatter = {
    ...frontmatter,
    updated: updatedDate,
    runs: currentRuns + 1,
    depth: currentDepth,
    status: currentDepth === 3 ? 'mature' : 'iterating',
    gaps,
    last_run: '/improve-company',
  };

  // Build updated content with history
  const updatedContent = `${originalContent}\n\n${newContentSection}${gaps.length > 0
    ? '\n\n## Gaps & Open Questions\n' + gaps.map(g => `- ${g}`).join('\n')
    : '\n\n## Gaps & Open Questions\n(None identified - answer quality is good)'}`;

  // Write file
  if (!dryRun) {
    writeMarkdownFile(filePath, updatedFrontmatter, updatedContent);
  }

  // Commit to git
  let commitResult = { success: true };
  if (!dryRun) {
    commitResult = commitChanges([filePath], `improve: deepen ${section}`);
  }

  if (dryRun) {
    return {
      status: 'success',
      message: '[DRY RUN] Would update file and commit',
      filesUpdated: [filePath],
      newDepth: currentDepth,
    };
  }

  if (!commitResult.success) {
    return {
      status: 'warning',
      message: `File updated but git commit failed: ${commitResult.message}`,
      filesUpdated: [filePath],
      newDepth: currentDepth,
    };
  }

  return {
    status: 'success',
    message: `Successfully deepened ${section} to depth ${currentDepth}`,
    filesUpdated: [filePath],
    newDepth: currentDepth,
  };
}

/**
 * Improve product profile by deepening a specific section
 * Reads existing section file, appends new insights, updates metadata
 *
 * @param {string} productName - Product name
 * @param {string} section - Section to improve (target-audience, solution, usp, market-positioning)
 * @param {string} newAnswer - New insights/answer from user
 * @param {object} options - { dryRun?: boolean }
 * @returns {Promise<object>} { status, filesUpdated, message, newDepth }
 */
async function improveProductProfile(productName, section, newAnswer, options = {}) {
  const { dryRun = false } = options;

  // Validate section
  const validSections = ['target-audience', 'solution', 'usp', 'market-positioning'];
  if (!validSections.includes(section)) {
    return {
      status: 'error',
      message: `Invalid section: ${section}. Valid options: ${validSections.join(', ')}`,
      filesUpdated: [],
      newDepth: null,
    };
  }

  // Check if product exists
  const { productExists, readMarkdownFile, writeMarkdownFile, getFilePath } = require('./file-utils');
  if (!productExists(productName)) {
    return {
      status: 'error',
      message: `Product "${productName}" does not exist. Create with /init-product first.`,
      filesUpdated: [],
      newDepth: null,
    };
  }

  // Read existing file
  const filePath = getFilePath(section, productName);
  const { frontmatter, content, exists } = readMarkdownFile(filePath);

  if (!exists) {
    return {
      status: 'error',
      message: `Section file not found: ${filePath}. Product may be incomplete.`,
      filesUpdated: [],
      newDepth: null,
    };
  }

  // Validate new answer
  const { validateAnswer } = require('./conversation');
  const validation = validateAnswer(newAnswer);
  if (!validation.isValid) {
    return {
      status: 'error',
      message: `Invalid answer: ${validation.error}`,
      filesUpdated: [],
      newDepth: null,
    };
  }

  // Parse and update frontmatter
  const currentRuns = frontmatter.runs || 1;
  const currentDepth = Math.min((frontmatter.depth || 1) + 1, 3);
  const updatedDate = new Date().toISOString().split('T')[0];

  // Combine original content with new insights
  const originalContent = content;
  const newContentSection = `## Additional Insights (Run ${currentRuns + 1})\n${newAnswer}`;

  // Combine full answer for gap detection
  const combinedAnswer = `${originalContent}\n\n${newAnswer}`;

  // Re-analyze gaps
  const gaps = getFollowUpQuestions(combinedAnswer, section);

  // Update frontmatter
  const updatedFrontmatter = {
    ...frontmatter,
    updated: updatedDate,
    runs: currentRuns + 1,
    depth: currentDepth,
    status: currentDepth === 3 ? 'mature' : 'iterating',
    gaps,
    last_run: '/improve-product',
  };

  // Build updated content with history
  const updatedContent = `${originalContent}\n\n${newContentSection}${gaps.length > 0
    ? '\n\n## Gaps & Open Questions\n' + gaps.map(g => `- ${g}`).join('\n')
    : '\n\n## Gaps & Open Questions\n(None identified - answer quality is good)'}`;

  // Write file
  if (!dryRun) {
    writeMarkdownFile(filePath, updatedFrontmatter, updatedContent);
  }

  // Commit to git
  let commitResult = { success: true };
  if (!dryRun) {
    commitResult = commitChanges([filePath], `improve: deepen ${productName} ${section}`);
  }

  if (dryRun) {
    return {
      status: 'success',
      message: '[DRY RUN] Would update file and commit',
      filesUpdated: [filePath],
      newDepth: currentDepth,
    };
  }

  if (!commitResult.success) {
    return {
      status: 'warning',
      message: `File updated but git commit failed: ${commitResult.message}`,
      filesUpdated: [filePath],
      newDepth: currentDepth,
    };
  }

  return {
    status: 'success',
    message: `Successfully deepened ${productName}/${section} to depth ${currentDepth}`,
    filesUpdated: [filePath],
    newDepth: currentDepth,
  };
}

module.exports = {
  initProfileWorkflow,
  initCompanyProfile,
  initProductProfile,
  improveCompanyProfile,
  improveProductProfile,
};
