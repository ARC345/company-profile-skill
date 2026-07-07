const {
  SECTIONS,
  SECTION_TITLES,
  COMPANY_SECTIONS,
  PRODUCT_SECTIONS,
  PRODUCT_SECTION_TITLES,
  DEFAULT_FRONTMATTER,
} = require('../constants');

describe('Constants Module', () => {
  test('SECTIONS should contain all company sections', () => {
    expect(SECTIONS.PROBLEM).toBe('problem');
    expect(SECTIONS.NORTH_STAR).toBe('north-star');
    expect(SECTIONS.VISION).toBe('vision');
    expect(SECTIONS.GOAL).toBe('goal');
    expect(SECTIONS.WHY_US_NOW).toBe('why-us-now');
    expect(SECTIONS.ASSUMPTIONS).toBe('assumptions');
  });

  test('SECTION_TITLES should map sections to human-readable titles', () => {
    expect(SECTION_TITLES['problem']).toBe('Problem Definition');
    expect(SECTION_TITLES['north-star']).toBe('North Star');
    expect(SECTION_TITLES['vision']).toBe('Vision');
    expect(SECTION_TITLES['goal']).toBe('Goal');
    expect(SECTION_TITLES['why-us-now']).toBe('Why Us & Why Now');
    expect(SECTION_TITLES['assumptions']).toBe('Assumptions');
  });

  test('COMPANY_SECTIONS should be an array of company section keys', () => {
    expect(Array.isArray(COMPANY_SECTIONS)).toBe(true);
    expect(COMPANY_SECTIONS).toHaveLength(5);
    expect(COMPANY_SECTIONS).toContain('problem');
    expect(COMPANY_SECTIONS).toContain('north-star');
    expect(COMPANY_SECTIONS).toContain('vision');
    expect(COMPANY_SECTIONS).toContain('goal');
    expect(COMPANY_SECTIONS).toContain('why-us-now');
  });

  test('PRODUCT_SECTIONS should contain all product sections', () => {
    expect(PRODUCT_SECTIONS.AUDIENCE).toBe('target-audience');
    expect(PRODUCT_SECTIONS.SOLUTION).toBe('solution');
    expect(PRODUCT_SECTIONS.USP).toBe('usp');
    expect(PRODUCT_SECTIONS.POSITIONING).toBe('market-positioning');
  });

  test('PRODUCT_SECTION_TITLES should map product sections to titles', () => {
    expect(PRODUCT_SECTION_TITLES['target-audience']).toBe('Target Audience');
    expect(PRODUCT_SECTION_TITLES['solution']).toBe('Solution');
    expect(PRODUCT_SECTION_TITLES['usp']).toBe('USP');
    expect(PRODUCT_SECTION_TITLES['market-positioning']).toBe('Market Positioning');
  });

  test('DEFAULT_FRONTMATTER should have required fields', () => {
    expect(DEFAULT_FRONTMATTER.depth).toBe(1);
    expect(DEFAULT_FRONTMATTER.status).toBe('initial');
    expect(DEFAULT_FRONTMATTER.runs).toBe(1);
    expect(Array.isArray(DEFAULT_FRONTMATTER.gaps)).toBe(true);
    expect(DEFAULT_FRONTMATTER.gaps).toHaveLength(0);
    expect(Array.isArray(DEFAULT_FRONTMATTER.tags)).toBe(true);
    expect(DEFAULT_FRONTMATTER.tags).toHaveLength(0);
  });
});
