const {
  COMPANY_QUESTIONS,
  PRODUCT_QUESTIONS,
  getCompanyQuestions,
  getProductQuestions,
  getPrimaryQuestion,
} = require('../questions');

describe('Questions Module', () => {
  describe('COMPANY_QUESTIONS', () => {
    test('should have 5 keys: problem, north-star, vision, goal, why-us-now', () => {
      const keys = Object.keys(COMPANY_QUESTIONS);
      expect(keys).toHaveLength(5);
      expect(keys).toContain('problem');
      expect(keys).toContain('north-star');
      expect(keys).toContain('vision');
      expect(keys).toContain('goal');
      expect(keys).toContain('why-us-now');
    });

    test('each question should have primary, followups, and context', () => {
      Object.values(COMPANY_QUESTIONS).forEach((question) => {
        expect(question).toHaveProperty('primary');
        expect(question).toHaveProperty('followups');
        expect(question).toHaveProperty('context');
        expect(typeof question.primary).toBe('string');
        expect(Array.isArray(question.followups)).toBe(true);
        expect(typeof question.context).toBe('string');
      });
    });

    test('problem section should have correct content', () => {
      const problem = COMPANY_QUESTIONS.problem;
      expect(problem.primary).toBe('What core problem does your company solve?');
      expect(problem.followups).toHaveLength(3);
      expect(problem.context).toBe('Customer pain point, urgency, scope');
    });

    test('north-star section should have correct content', () => {
      const northStar = COMPANY_QUESTIONS['north-star'];
      expect(northStar.primary).toBe(
        "What's your north star metric or guiding principle?"
      );
      expect(northStar.followups).toHaveLength(3);
      expect(northStar.context).toBe('Central success metric, strategic anchor');
    });

    test('vision section should have correct content', () => {
      const vision = COMPANY_QUESTIONS.vision;
      expect(vision.primary).toBe(
        "What does the world look like when you've succeeded?"
      );
      expect(vision.followups).toHaveLength(3);
      expect(vision.context).toBe('Long-term aspirational state, impact');
    });

    test('goal section should have correct content', () => {
      const goal = COMPANY_QUESTIONS.goal;
      expect(goal.primary).toBe(
        'What are you trying to achieve in the next 12-18 months?'
      );
      expect(goal.followups).toHaveLength(3);
      expect(goal.context).toBe('Near-term objectives, milestones');
    });

    test('why-us-now section should have correct content', () => {
      const whyUsNow = COMPANY_QUESTIONS['why-us-now'];
      expect(whyUsNow.primary).toBe(
        'Why is your team uniquely positioned to do this? Why now?'
      );
      expect(whyUsNow.followups).toHaveLength(3);
      expect(whyUsNow.context).toBe(
        'Founder advantage, market timing, competitive differentiation'
      );
    });

    test('all followups should be non-empty strings', () => {
      Object.values(COMPANY_QUESTIONS).forEach((question) => {
        question.followups.forEach((followup) => {
          expect(typeof followup).toBe('string');
          expect(followup.length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe('PRODUCT_QUESTIONS', () => {
    test('should have 4 keys: target-audience, solution, usp, market-positioning', () => {
      const keys = Object.keys(PRODUCT_QUESTIONS);
      expect(keys).toHaveLength(4);
      expect(keys).toContain('target-audience');
      expect(keys).toContain('solution');
      expect(keys).toContain('usp');
      expect(keys).toContain('market-positioning');
    });

    test('each question should have primary, followups, and context', () => {
      Object.values(PRODUCT_QUESTIONS).forEach((question) => {
        expect(question).toHaveProperty('primary');
        expect(question).toHaveProperty('followups');
        expect(question).toHaveProperty('context');
        expect(typeof question.primary).toBe('string');
        expect(Array.isArray(question.followups)).toBe(true);
        expect(typeof question.context).toBe('string');
      });
    });

    test('target-audience section should have correct content', () => {
      const audience = PRODUCT_QUESTIONS['target-audience'];
      expect(audience.primary).toBe(
        'Who is the primary customer for this product?'
      );
      expect(audience.followups).toHaveLength(3);
      expect(audience.context).toBe('Customer persona, segment sizing, needs');
    });

    test('solution section should have correct content', () => {
      const solution = PRODUCT_QUESTIONS.solution;
      expect(solution.primary).toBe('How does this product solve their problem?');
      expect(solution.followups).toHaveLength(3);
      expect(solution.context).toBe(
        'Product mechanism, differentiation, why-not-alternatives'
      );
    });

    test('usp section should have correct content', () => {
      const usp = PRODUCT_QUESTIONS.usp;
      expect(usp.primary).toBe(
        'What makes this product different from competitors?'
      );
      expect(usp.followups).toHaveLength(3);
      expect(usp.context).toBe(
        'Unique selling proposition, defensible moat, key differentiators'
      );
    });

    test('market-positioning section should have correct content', () => {
      const positioning = PRODUCT_QUESTIONS['market-positioning'];
      expect(positioning.primary).toBe(
        'How should customers perceive this product relative to alternatives?'
      );
      expect(positioning.followups).toHaveLength(3);
      expect(positioning.context).toBe(
        'Category positioning, relationship to company strategy, customer perception'
      );
    });

    test('all followups should be non-empty strings', () => {
      Object.values(PRODUCT_QUESTIONS).forEach((question) => {
        question.followups.forEach((followup) => {
          expect(typeof followup).toBe('string');
          expect(followup.length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe('getCompanyQuestions()', () => {
    test('should return COMPANY_QUESTIONS object', () => {
      const result = getCompanyQuestions();
      expect(result).toEqual(COMPANY_QUESTIONS);
      expect(Object.keys(result)).toHaveLength(5);
    });
  });

  describe('getProductQuestions()', () => {
    test('should return PRODUCT_QUESTIONS object', () => {
      const result = getProductQuestions();
      expect(result).toEqual(PRODUCT_QUESTIONS);
      expect(Object.keys(result)).toHaveLength(4);
    });
  });

  describe('getPrimaryQuestion()', () => {
    test('should return primary question for company section', () => {
      expect(getPrimaryQuestion('problem')).toBe(
        'What core problem does your company solve?'
      );
      expect(getPrimaryQuestion('north-star')).toBe(
        "What's your north star metric or guiding principle?"
      );
      expect(getPrimaryQuestion('vision')).toBe(
        "What does the world look like when you've succeeded?"
      );
      expect(getPrimaryQuestion('goal')).toBe(
        'What are you trying to achieve in the next 12-18 months?'
      );
      expect(getPrimaryQuestion('why-us-now')).toBe(
        'Why is your team uniquely positioned to do this? Why now?'
      );
    });

    test('should return primary question for product section when productName is provided', () => {
      expect(getPrimaryQuestion('target-audience', 'MyProduct')).toBe(
        'Who is the primary customer for this product?'
      );
      expect(getPrimaryQuestion('solution', 'MyProduct')).toBe(
        'How does this product solve their problem?'
      );
      expect(getPrimaryQuestion('usp', 'MyProduct')).toBe(
        'What makes this product different from competitors?'
      );
      expect(getPrimaryQuestion('market-positioning', 'MyProduct')).toBe(
        'How should customers perceive this product relative to alternatives?'
      );
    });

    test('should return undefined for invalid section', () => {
      expect(getPrimaryQuestion('invalid-section')).toBeUndefined();
    });
  });
});
