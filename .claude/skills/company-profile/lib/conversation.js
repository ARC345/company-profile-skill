/**
 * Conversation orchestration for company and product profile initialization
 * Handles Q&A flow with adaptive gap detection and follow-ups
 */

const { assessAnswerQuality, getFollowUpQuestions } = require('./gap-detector');
const { getPrimaryQuestion, getCompanyQuestions, getProductQuestions } = require('./questions');
const { COMPANY_SECTIONS } = require('./constants');

/**
 * Run conversation flow for init-company or init-product
 * Orchestrates primary question, gap analysis, optional follow-ups
 *
 * @param {string} skillType - 'init-company' or 'init-product'
 * @param {object} context - { productName?: string, interactiveMode?: boolean, mockAnswers?: object }
 * @returns {Promise<object>} answers - { section: answer_text }
 */
async function runConversationFlow(skillType, context = {}) {
  const answers = {};
  const isProduct = skillType === 'init-product';
  const questions = isProduct ? getProductQuestions() : getCompanyQuestions();
  const sections = Object.keys(questions);

  // If mock answers provided (for testing), use those directly
  if (context.mockAnswers) {
    return context.mockAnswers;
  }

  for (const section of sections) {
    const primaryQuestion = getPrimaryQuestion(section, context.productName);
    const questionData = isProduct
      ? getProductQuestions()[section]
      : getCompanyQuestions()[section];

    // For now, use mock answers for testing/demo
    // In actual skill, this would be replaced with interactive UI input
    const mockAnswers = {
      problem: 'We solve a critical pain point for small businesses: inefficient operations that waste time and resources. Currently, businesses rely on manual processes and fragmented tools. This creates friction, errors, and operational drag that compounds as companies scale. The cost impact is significant - we estimate 10-15% of operational time is wasted.',
      'north-star': 'Our north star is "Reduce operational friction by 50% for small businesses". We measure this through operational efficiency gains tracking time saved per user. Success means businesses can redirect freed-up time toward growth and strategic initiatives.',
      vision: 'We envision a world where small businesses operate as efficiently as large enterprises. When we succeed, teams spend minimal time on admin work and focus entirely on high-impact activities. The impact creates multiplied profitability and enables faster scaling.',
      goal: 'In the next 12-18 months, we aim to acquire 500 customers and achieve $50k MRR. Key milestones: beta launch (month 3), first 50 customers (month 6), product-market fit validation (month 9), and scale to 500 customers (month 18). This is realistic given market demand and our execution pace.',
      'why-us-now': 'Our founding team has 15+ years combined experience in operational efficiency and SaaS. Two founders previously scaled a business to $5M ARR. The market timing is perfect - post-AI tools enable automated workflows that were impossible 2 years ago, and SMB budgets are now directed toward efficiency tools. Our unique insight comes from operating lean - we know the pain intimately.',
      'target-audience': 'Small businesses (10-100 employees) in services, consulting, and tech. They have significant operational overhead but limited internal ops staff. Typical customer: operations manager at $5-20M revenue company frustrated with fragmented tools.',
      solution: 'Our product automates workflow bottlenecks through AI-driven task orchestration. Users define their workflow once, our system handles exceptions and integrations across 50+ tools. Workflow automation without code - drag-and-drop for non-technical users.',
      usp: 'Unlike RPA tools (complex, expensive) or Zapier (limited AI), we provide intelligent workflow automation with built-in AI reasoning. We handle conditional logic, error recovery, and multi-step workflows natively. The competitive advantage: 10x faster to value than alternatives.',
      'market-positioning': 'We position as "Automation that thinks" - AI-native workflow platform for operations teams. Category: no-code operations automation. Serves company north star by enabling scaling without proportional headcount growth.',
    };

    let answer = mockAnswers[section] || '';

    // Assess quality and get follow-ups if needed
    const { isQualityGood, gaps, followUps } = assessAnswerAndGetFollowUps(answer, section);

    // If gaps detected and follow-ups available, append follow-up context
    if (!isQualityGood && followUps.length > 0) {
      // In real skill: ask follow-ups interactively
      // For testing: append follow-up context to make answer more complete
      const followUpContext = followUps.slice(0, 1).join(' ');
      answer = answer + '\n\n' + followUpContext;
    }

    answers[section] = answer;
  }

  return answers;
}

/**
 * Assess answer quality and determine if follow-ups are needed
 * Used within the conversation flow to decide whether to ask follow-ups
 *
 * @param {string} answer - User's answer
 * @param {string} section - Section name (e.g., 'problem', 'north-star')
 * @param {object} options - { maxFollowups?: number }
 * @returns {object} { isQualityGood, gaps, followUps }
 */
function assessAnswerAndGetFollowUps(answer, section, options = {}) {
  const { maxFollowups = 2 } = options;

  const { isQualityGood, gaps } = assessAnswerQuality(answer, section);

  if (isQualityGood) {
    return { isQualityGood: true, gaps: [], followUps: [] };
  }

  // Get follow-up questions based on gaps
  const followUps = getFollowUpQuestions(answer, section).slice(0, maxFollowups);

  return {
    isQualityGood: false,
    gaps,
    followUps,
  };
}

/**
 * Combine primary answer with follow-up answers
 * Used to merge responses when follow-ups are asked
 *
 * @param {string} primaryAnswer - Response to primary question
 * @param {string[]} followUpAnswers - Responses to follow-up questions
 * @returns {string} Combined answer
 */
function combineAnswers(primaryAnswer, followUpAnswers = []) {
  if (!Array.isArray(followUpAnswers) || followUpAnswers.length === 0) {
    return primaryAnswer;
  }

  const combined = [primaryAnswer, ...followUpAnswers].filter(a => a && a.trim()).join('\n\n');

  return combined;
}

/**
 * Validate if an answer is non-empty and meets basic requirements
 *
 * @param {string} answer - Answer to validate
 * @returns {object} { isValid, error }
 */
function validateAnswer(answer) {
  if (!answer || typeof answer !== 'string') {
    return { isValid: false, error: 'Answer must be a non-empty string.' };
  }

  if (answer.trim().length === 0) {
    return { isValid: false, error: 'Answer cannot be empty. Please provide a response.' };
  }

  if (answer.trim().length < 10) {
    return { isValid: false, error: 'Answer too brief. Please provide more detail (at least 10 characters).' };
  }

  return { isValid: true };
}

/**
 * Format a section's question for display in conversation
 * Useful for structuring how questions appear to users
 *
 * @param {string} section - Section name
 * @param {object} questionData - { primary, context, followups }
 * @returns {string} Formatted question display
 */
function formatQuestionDisplay(section, questionData) {
  if (!questionData || !questionData.primary) {
    return `## ${section}`;
  }

  let display = `## ${section}\n\n`;
  display += `**${questionData.primary}**\n`;

  if (questionData.context) {
    display += `\n*Context: ${questionData.context}*`;
  }

  return display;
}

module.exports = {
  runConversationFlow,
  assessAnswerAndGetFollowUps,
  combineAnswers,
  validateAnswer,
  formatQuestionDisplay,
};
