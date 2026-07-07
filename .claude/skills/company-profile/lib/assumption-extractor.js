/**
 * Extract implicit assumptions from company profile answers
 */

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
    if (problem.toLowerCase().includes('small'))
      assumptions.market.push(
        'Market segment exists and is significant enough to sustain business'
      );
    if (problem.toLowerCase().includes('grow') || problem.toLowerCase().includes('scale'))
      assumptions.market.push('Market is growing or expanding');
  }
  if (goal) {
    assumptions.market.push(`Market can support growth targets mentioned: "${goal.substring(0, 50)}..."`);
  }

  // Competitive assumptions (from whyUsNow, problem)
  if (whyUsNow) {
    if (whyUsNow.toLowerCase().includes('unique') || whyUsNow.toLowerCase().includes('only')) {
      assumptions.competitive.push(
        'No existing solution solves this at competitive price/quality'
      );
    }
    if (
      whyUsNow.toLowerCase().includes('timing') ||
      whyUsNow.toLowerCase().includes('trend')
    ) {
      assumptions.competitive.push(
        'Market timing gives competitive advantage vs. existing players'
      );
    }
  }

  // Execution assumptions (from goal, whyUsNow)
  if (goal && goal.length > 0) {
    assumptions.execution.push('Can achieve stated goal within assumed timeframe');
  }
  if (whyUsNow && whyUsNow.toLowerCase().includes('team')) {
    assumptions.execution.push('Current team has skills/resources to execute');
  }

  // Business assumptions (from northStar, problem)
  if (northStar && northStar.toLowerCase().includes('revenue')) {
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

  if (assumptions.market && assumptions.market.length > 0) {
    sections.push('## Market Assumptions\n' + assumptions.market.map(a => `- ${a}`).join('\n'));
  }

  if (assumptions.competitive && assumptions.competitive.length > 0) {
    sections.push(
      '## Competitive Assumptions\n' + assumptions.competitive.map(a => `- ${a}`).join('\n')
    );
  }

  if (assumptions.execution && assumptions.execution.length > 0) {
    sections.push(
      '## Execution Assumptions\n' + assumptions.execution.map(a => `- ${a}`).join('\n')
    );
  }

  if (assumptions.business && assumptions.business.length > 0) {
    sections.push('## Business Assumptions\n' + assumptions.business.map(a => `- ${a}`).join('\n'));
  }

  if (assumptions.testing && assumptions.testing.length > 0) {
    sections.push('## Testing Strategy\n' + assumptions.testing.map(a => `- ${a}`).join('\n'));
  }

  return sections.join('\n\n');
}

module.exports = {
  extractAssumptions,
  formatAssumptionsContent,
};
