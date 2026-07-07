const {
  extractAssumptions,
  formatAssumptionsContent,
} = require('../assumption-extractor');

describe('Assumption Extractor Module', () => {
  describe('extractAssumptions', () => {
    test('should extract assumptions from company answers', () => {
      const answers = {
        problem: 'Small restaurants waste thousands monthly on food spoilage',
        northStar: 'Reduce food waste by 50% across restaurant industry',
        vision: 'Every restaurant uses AI to predict spoilage and minimize waste',
        goal: 'Acquire 100 restaurant customers in next 12 months',
        whyUsNow: 'AI technology enables accurate spoilage prediction; restaurant margins are tightening',
      };

      const assumptions = extractAssumptions(answers);

      expect(assumptions).toHaveProperty('market');
      expect(assumptions).toHaveProperty('competitive');
      expect(assumptions).toHaveProperty('execution');
      expect(assumptions).toHaveProperty('business');
      expect(assumptions).toHaveProperty('testing');

      expect(Array.isArray(assumptions.market)).toBe(true);
      expect(Array.isArray(assumptions.competitive)).toBe(true);
      expect(Array.isArray(assumptions.execution)).toBe(true);
      expect(Array.isArray(assumptions.business)).toBe(true);
      expect(Array.isArray(assumptions.testing)).toBe(true);
    });

    test('should extract market assumptions from problem', () => {
      const answers = {
        problem: 'Small restaurants waste thousands monthly on food spoilage',
        northStar: 'Reduce food waste',
        vision: 'AI adoption in restaurants',
        goal: 'Acquire 100 customers',
        whyUsNow: 'Market timing is right',
      };

      const assumptions = extractAssumptions(answers);

      expect(assumptions.market.length).toBeGreaterThan(0);
      expect(
        assumptions.market.some(a => a.includes('segment'))
      ).toBe(true);
    });

    test('should extract market assumptions from goal', () => {
      const answers = {
        problem: 'Problem exists',
        northStar: 'North star metric',
        vision: 'Future vision',
        goal: 'Grow revenue from $100k to $500k ARR',
        whyUsNow: 'Timing is right',
      };

      const assumptions = extractAssumptions(answers);

      expect(assumptions.market.length).toBeGreaterThan(0);
      expect(
        assumptions.market.some(a => a.includes('growth'))
      ).toBe(true);
    });

    test('should extract competitive assumptions from why-us-now', () => {
      const answers = {
        problem: 'Market problem',
        northStar: 'Metric',
        vision: 'Vision',
        goal: 'Goal',
        whyUsNow: 'Our unique approach gives us competitive advantage',
      };

      const assumptions = extractAssumptions(answers);

      expect(assumptions.competitive.length).toBeGreaterThan(0);
    });

    test('should extract execution assumptions from goal and team', () => {
      const answers = {
        problem: 'Problem',
        northStar: 'Metric',
        vision: 'Vision',
        goal: 'Acquire 100 customers',
        whyUsNow: 'Our team has deep experience in this domain',
      };

      const assumptions = extractAssumptions(answers);

      expect(assumptions.execution.length).toBeGreaterThan(0);
      expect(
        assumptions.execution.some(a => a.includes('team'))
      ).toBe(true);
    });

    test('should extract business assumptions from north-star', () => {
      const answers = {
        problem: 'Market need exists',
        northStar: 'Revenue growth is our north star metric',
        vision: 'Vision statement',
        goal: 'Goal for next year',
        whyUsNow: 'Now is the time',
      };

      const assumptions = extractAssumptions(answers);

      expect(assumptions.business.length).toBeGreaterThan(0);
      expect(
        assumptions.business.some(a => a.includes('revenue') || a.includes('budget'))
      ).toBe(true);
    });

    test('should always extract testing assumptions', () => {
      const answers = {
        problem: 'Problem',
        northStar: 'Metric',
        vision: 'Vision',
        goal: 'Goal',
        whyUsNow: 'Timing',
      };

      const assumptions = extractAssumptions(answers);

      expect(assumptions.testing.length).toBeGreaterThan(0);
      expect(
        assumptions.testing.some(a => a.includes('market') || a.includes('product-market fit'))
      ).toBe(true);
    });

    test('should handle partial answers gracefully', () => {
      const answers = {
        problem: 'We solve X',
        northStar: '',
        vision: '',
        goal: '',
        whyUsNow: '',
      };

      const assumptions = extractAssumptions(answers);

      expect(assumptions.market).toBeDefined();
      expect(assumptions.testing.length).toBeGreaterThan(0);
    });
  });

  describe('formatAssumptionsContent', () => {
    test('should format assumptions as markdown', () => {
      const assumptions = {
        market: ['Market is growing'],
        competitive: ['No direct competitors'],
        execution: ['Team can execute'],
        business: ['Unit economics work'],
        testing: ['Validate PMF'],
      };

      const markdown = formatAssumptionsContent(assumptions);

      expect(markdown).toContain('## Market Assumptions');
      expect(markdown).toContain('## Competitive Assumptions');
      expect(markdown).toContain('## Execution Assumptions');
      expect(markdown).toContain('## Business Assumptions');
      expect(markdown).toContain('## Testing Strategy');
    });

    test('should format each assumption as a bullet point', () => {
      const assumptions = {
        market: ['Market is large', 'Market is growing'],
        competitive: [],
        execution: [],
        business: [],
        testing: [],
      };

      const markdown = formatAssumptionsContent(assumptions);

      expect(markdown).toContain('- Market is large');
      expect(markdown).toContain('- Market is growing');
    });

    test('should skip empty assumption categories', () => {
      const assumptions = {
        market: [],
        competitive: [],
        execution: ['Team can ship fast'],
        business: [],
        testing: [],
      };

      const markdown = formatAssumptionsContent(assumptions);

      expect(markdown).not.toContain('Market Assumptions');
      expect(markdown).not.toContain('Competitive Assumptions');
      expect(markdown).toContain('Execution Assumptions');
      expect(markdown).toContain('- Team can ship fast');
    });

    test('should produce valid markdown format', () => {
      const assumptions = {
        market: ['Assumption 1'],
        competitive: ['Assumption 2'],
        execution: [],
        business: [],
        testing: ['Assumption 3'],
      };

      const markdown = formatAssumptionsContent(assumptions);

      // Check markdown structure
      expect(markdown).toMatch(/## Market Assumptions\n- /);
      expect(markdown).toMatch(/## Competitive Assumptions\n- /);
      expect(markdown).toMatch(/## Testing Strategy\n- /);
      // Should have sections separated by blank lines
      expect(markdown).toContain('\n\n');
    });

    test('should handle multiple assumptions per category', () => {
      const assumptions = {
        market: ['Assumption 1', 'Assumption 2', 'Assumption 3'],
        competitive: [],
        execution: [],
        business: [],
        testing: [],
      };

      const markdown = formatAssumptionsContent(assumptions);

      expect(markdown).toContain('- Assumption 1');
      expect(markdown).toContain('- Assumption 2');
      expect(markdown).toContain('- Assumption 3');
    });

    test('should work with full extracted assumptions', () => {
      const answers = {
        problem: 'Small restaurants waste thousands monthly',
        northStar: 'Reduce waste by 50%',
        vision: 'AI-powered spoilage tracking',
        goal: 'Acquire 100 customers',
        whyUsNow: 'Our team has unique expertise',
      };

      const assumptions = extractAssumptions(answers);
      const markdown = formatAssumptionsContent(assumptions);

      expect(markdown.length).toBeGreaterThan(0);
      expect(markdown).toContain('## ');
      expect(markdown).toContain('- ');
    });
  });
});
