/**
 * Constants for company and product profile sections
 */

const SECTIONS = {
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
