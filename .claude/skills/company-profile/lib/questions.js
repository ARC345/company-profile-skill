/**
 * Questions and prompts for company and product profiles
 * Contains primary questions, followups, and context for each section
 */

const COMPANY_QUESTIONS = {
  problem: {
    primary: 'What core problem does your company solve?',
    followups: [
      'Who experiences this problem most acutely?',
      "What's the status quo today for these customers?",
      'How urgent/painful is this problem?',
    ],
    context: 'Customer pain point, urgency, scope',
  },
  'north-star': {
    primary: "What's your north star metric or guiding principle?",
    followups: [
      'How does this metric define success?',
      'How do you measure it?',
      'Why this metric specifically?',
    ],
    context: 'Central success metric, strategic anchor',
  },
  vision: {
    primary: "What does the world look like when you've succeeded?",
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
      "What's the timing advantage?",
      'What unique insight or experience do you have?',
      "Why couldn't someone else do this?",
    ],
    context: 'Founder advantage, market timing, competitive differentiation',
  },
};

const PRODUCT_QUESTIONS = {
  'target-audience': {
    primary: 'Who is the primary customer for this product?',
    followups: [
      "What's their biggest pain point related to your product?",
      'How big is this customer segment?',
      'What does a typical customer look like?',
    ],
    context: 'Customer persona, segment sizing, needs',
  },
  solution: {
    primary: 'How does this product solve their problem?',
    followups: [
      "What's unique about your approach?",
      'Why not use existing alternatives?',
      'What\'s the core mechanism or workflow?',
    ],
    context: 'Product mechanism, differentiation, why-not-alternatives',
  },
  usp: {
    primary: 'What makes this product different from competitors?',
    followups: [
      'What would make customers choose you over alternatives?',
      "What's your defensible advantage?",
      "What's hard for competitors to copy?",
    ],
    context: 'Unique selling proposition, defensible moat, key differentiators',
  },
  'market-positioning': {
    primary:
      'How should customers perceive this product relative to alternatives?',
    followups: [
      'What market category do you own or want to own?',
      "What's your positioning statement?",
      "How does this serve the company's north star?",
    ],
    context:
      'Category positioning, relationship to company strategy, customer perception',
  },
};

/**
 * Get all company questions
 * @returns {Object} COMPANY_QUESTIONS object
 */
const getCompanyQuestions = () => COMPANY_QUESTIONS;

/**
 * Get all product questions
 * @returns {Object} PRODUCT_QUESTIONS object
 */
const getProductQuestions = () => PRODUCT_QUESTIONS;

/**
 * Get primary question for a given section
 * Routes to company or product questions based on section name and productName parameter
 * @param {string} section - The section name (e.g., 'problem', 'target-audience')
 * @param {string} [productName] - Optional product name; if provided, routes to product questions
 * @returns {string|undefined} The primary question string, or undefined if section not found
 */
const getPrimaryQuestion = (section, productName) => {
  if (productName) {
    return PRODUCT_QUESTIONS[section]?.primary;
  }
  return COMPANY_QUESTIONS[section]?.primary;
};

module.exports = {
  COMPANY_QUESTIONS,
  PRODUCT_QUESTIONS,
  getCompanyQuestions,
  getProductQuestions,
  getPrimaryQuestion,
};
