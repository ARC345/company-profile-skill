const {
  runConversationFlow,
  assessAnswerAndGetFollowUps,
  combineAnswers,
  validateAnswer,
  formatQuestionDisplay,
} = require('../conversation');

describe('Conversation Module', () => {
  describe('validateAnswer', () => {
    test('should reject null or undefined', () => {
      const result1 = validateAnswer(null);
      const result2 = validateAnswer(undefined);

      expect(result1.isValid).toBe(false);
      expect(result2.isValid).toBe(false);
    });

    test('should reject empty string', () => {
      const result = validateAnswer('');
      expect(result.isValid).toBe(false);
      expect(result.error).toMatch(/empty|non-empty/i);
    });

    test('should reject whitespace-only string', () => {
      const result = validateAnswer('   ');
      expect(result.isValid).toBe(false);
    });

    test('should reject answers that are too brief', () => {
      const result = validateAnswer('short');
      expect(result.isValid).toBe(false);
      expect(result.error).toMatch(/too brief/i);
    });

    test('should accept valid answer', () => {
      const result = validateAnswer('This is a valid answer with sufficient length.');
      expect(result.isValid).toBe(true);
    });

    test('should reject non-string input', () => {
      const result = validateAnswer(123);
      expect(result.isValid).toBe(false);
    });
  });

  describe('combineAnswers', () => {
    test('should return primary answer if no follow-ups', () => {
      const result = combineAnswers('Primary answer');
      expect(result).toBe('Primary answer');
    });

    test('should combine primary and follow-up answers', () => {
      const result = combineAnswers('Primary', ['Follow-up 1', 'Follow-up 2']);
      expect(result).toContain('Primary');
      expect(result).toContain('Follow-up 1');
      expect(result).toContain('Follow-up 2');
    });

    test('should ignore empty follow-ups', () => {
      const result = combineAnswers('Primary', ['', 'Follow-up', '  ']);
      expect(result).toContain('Primary');
      expect(result).toContain('Follow-up');
      expect(result).not.toContain('Follow-up 2');
    });

    test('should separate combined answers with newlines', () => {
      const result = combineAnswers('First', ['Second', 'Third']);
      expect(result).toContain('\n\n');
    });

    test('should handle empty follow-up array', () => {
      const result = combineAnswers('Answer', []);
      expect(result).toBe('Answer');
    });
  });

  describe('assessAnswerAndGetFollowUps', () => {
    test('should return no gaps for quality answer', () => {
      const answer =
        'Restaurants face a real problem with food waste: spoilage costs them thousands monthly. Today, they use manual checks which miss early signs of spoilage. We solve this with AI prediction.';
      const result = assessAnswerAndGetFollowUps(answer, 'problem');
      expect(result.isQualityGood).toBe(true);
      expect(result.gaps).toHaveLength(0);
      expect(result.followUps).toHaveLength(0);
    });

    test('should return gaps for shallow answer', () => {
      const answer = 'We solve problems for businesses.';
      const result = assessAnswerAndGetFollowUps(answer, 'problem');
      expect(result.isQualityGood).toBe(false);
      expect(result.gaps.length).toBeGreaterThan(0);
    });

    test('should return follow-ups for shallow answer', () => {
      const answer = 'We help small businesses.';
      const result = assessAnswerAndGetFollowUps(answer, 'problem');
      expect(result.followUps.length).toBeGreaterThan(0);
    });

    test('should respect maxFollowups option', () => {
      const answer = 'We solve problems for businesses.';
      const result = assessAnswerAndGetFollowUps(answer, 'problem', { maxFollowups: 1 });
      expect(result.followUps.length).toBeLessThanOrEqual(1);
    });

    test('should handle different sections', () => {
      const answers = {
        problem: 'Small businesses waste time managing inventory',
        'north-star': 'Reduce inventory management time by 80%',
        vision: 'Every small business has perfect inventory visibility',
        goal: 'Get 50 customers in next 12 months',
        'why-us-now': 'Team has 10 years of supply chain experience and market is ready',
      };

      Object.entries(answers).forEach(([section, answer]) => {
        const result = assessAnswerAndGetFollowUps(answer, section);
        expect(result).toHaveProperty('isQualityGood');
        expect(result).toHaveProperty('gaps');
        expect(result).toHaveProperty('followUps');
      });
    });
  });

  describe('formatQuestionDisplay', () => {
    test('should format question with primary text', () => {
      const questionData = {
        primary: 'What is your problem?',
        context: 'Customer pain point',
      };
      const result = formatQuestionDisplay('problem', questionData);
      expect(result).toContain('problem');
      expect(result).toContain('What is your problem?');
      expect(result).toContain('Customer pain point');
    });

    test('should handle null question data', () => {
      const result = formatQuestionDisplay('problem', null);
      expect(result).toContain('problem');
    });

    test('should handle missing context', () => {
      const questionData = { primary: 'A question' };
      const result = formatQuestionDisplay('test', questionData);
      expect(result).toContain('A question');
    });

    test('should format as markdown heading', () => {
      const questionData = { primary: 'Question?' };
      const result = formatQuestionDisplay('section', questionData);
      expect(result).toContain('##');
    });
  });

  describe('runConversationFlow', () => {
    test('should return answers object for company flow', async () => {
      const result = await runConversationFlow('init-company');
      expect(result).toBeInstanceOf(Object);
      expect(Object.keys(result).length).toBeGreaterThan(0);
    });

    test('should return answers object for product flow', async () => {
      const result = await runConversationFlow('init-product', { productName: 'test-product' });
      expect(result).toBeInstanceOf(Object);
      expect(Object.keys(result).length).toBeGreaterThan(0);
    });

    test('should have all expected sections for company flow', async () => {
      const result = await runConversationFlow('init-company');
      const expectedSections = ['problem', 'north-star', 'vision', 'goal', 'why-us-now'];
      expectedSections.forEach(section => {
        expect(result).toHaveProperty(section);
      });
    });

    test('should have all expected sections for product flow', async () => {
      const result = await runConversationFlow('init-product', { productName: 'test' });
      const expectedSections = ['target-audience', 'solution', 'usp', 'market-positioning'];
      expectedSections.forEach(section => {
        expect(result).toHaveProperty(section);
      });
    });

    test('should return string answers for all sections', async () => {
      const result = await runConversationFlow('init-company');
      Object.values(result).forEach(answer => {
        expect(typeof answer).toBe('string');
        expect(answer.length).toBeGreaterThan(0);
      });
    });

    test('should accept mock answers override', async () => {
      const mockAnswers = {
        problem: 'Test problem',
        'north-star': 'Test metric',
        vision: 'Test vision',
        goal: 'Test goal',
        'why-us-now': 'Test timing',
      };
      const result = await runConversationFlow('init-company', { mockAnswers });
      expect(result).toEqual(mockAnswers);
    });

    test('should generate quality answers with sufficient detail', async () => {
      const result = await runConversationFlow('init-company');
      Object.values(result).forEach(answer => {
        // Each answer should have meaningful content
        expect(answer.length).toBeGreaterThan(20);
      });
    });
  });
});
