/**
 * Gap detection for assessing answer quality and determining follow-up questions
 */

/**
 * Check if text contains any of the given keywords (case-insensitive)
 * @private
 * @param {string[]} keywords - Keywords to search for
 * @param {string} text - Text to search in
 * @returns {boolean}
 */
function hasKeywords(keywords, text = '') {
  const lowerText = text.toLowerCase();
  return keywords.some(kw => lowerText.includes(kw.toLowerCase()));
}

/**
 * Assess if an answer has sufficient quality/depth
 * @param {string} answer - User's answer
 * @param {string} section - Section name (e.g., 'problem', 'north-star')
 * @returns {object} { isQualityGood, gaps }
 */
function assessAnswerQuality(answer, section) {
  const trimmed = answer.trim();

  // Baseline: minimum length check
  if (trimmed.length < 15) {
    return {
      isQualityGood: false,
      gaps: [`Answer too brief (${trimmed.length} chars). Please provide more detail.`],
    };
  }

  // Section-specific heuristics
  const heuristics = {
    problem: [
      {
        check: () => trimmed.split(' ').length < 15,
        gap: 'Who specifically experiences this problem?',
      },
      {
        check: () =>
          !hasKeywords(['pain', 'problem', 'challenge', 'difficult', 'struggle'], trimmed),
        gap: 'What makes this a real problem?',
      },
      {
        check: () => !hasKeywords(['currently', 'today', 'status quo'], trimmed),
        gap: 'What\'s the current state/status quo?',
      },
    ],
    'north-star': [
      {
        check: () =>
          !hasKeywords(['metric', 'measure', 'track', '%', 'goal', 'target'], trimmed),
        gap: 'How do you measure this north star?',
      },
      {
        check: () => trimmed.split(' ').length < 10,
        gap: 'How does this metric define success?',
      },
    ],
    vision: [
      {
        check: () => !hasKeywords(['world', 'future', 'when', 'succeed', 'achieved'], trimmed),
        gap: 'Paint the picture: what does success look like?',
      },
      {
        check: () =>
          !hasKeywords(['change', 'impact', 'benefit', 'transform'], trimmed),
        gap: 'What specifically changes?',
      },
    ],
    goal: [
      {
        check: () => !hasKeywords(['month', 'quarter', 'year', 'timeline'], trimmed),
        gap: 'What\'s your timeframe (e.g., next 12-18 months)?',
      },
      {
        check: () =>
          !hasKeywords(['achieve', 'reach', 'build', 'launch', 'target'], trimmed),
        gap: 'What concrete milestones?',
      },
    ],
    'why-us-now': [
      {
        check: () => !hasKeywords(['team', 'founder', 'experience', 'background'], trimmed),
        gap: 'What makes your team uniquely positioned?',
      },
      {
        check: () => !hasKeywords(['timing', 'market', 'trend', 'now', 'advantage'], trimmed),
        gap: 'Why now? What\'s the market timing?',
      },
    ],
  };

  const gaps = [];
  const sectionHeuristics = heuristics[section] || [];

  for (const h of sectionHeuristics) {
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

module.exports = {
  assessAnswerQuality,
  getFollowUpQuestions,
};
