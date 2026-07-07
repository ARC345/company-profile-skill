const {
  assessAnswerQuality,
  getFollowUpQuestions,
} = require('../gap-detector');

describe('Gap Detector Module', () => {
  describe('assessAnswerQuality', () => {
    test('should identify answer as poor quality if too short', () => {
      const answer = 'short';
      const result = assessAnswerQuality(answer, 'problem');
      expect(result.isQualityGood).toBe(false);
      expect(result.gaps.length).toBeGreaterThan(0);
    });

    test('should check for problem keywords', () => {
      const shortAnswer = 'We help businesses.';
      const result = assessAnswerQuality(shortAnswer, 'problem');
      expect(result.isQualityGood).toBe(false);
      expect(result.gaps.some(g => g.includes('problem'))).toBe(true);
    });

    test('should accept problem answer with all heuristics', () => {
      const goodAnswer =
        'We help restaurants reduce food waste by tracking spoilage. This is a real pain today for restaurant owners who struggle with inventory management and lose thousands in monthly waste.';
      const result = assessAnswerQuality(goodAnswer, 'problem');
      expect(result.isQualityGood).toBe(true);
      expect(result.gaps).toHaveLength(0);
    });

    test('should check for north-star keywords and measurement', () => {
      const answer = 'We want to reduce food waste.';
      const result = assessAnswerQuality(answer, 'north-star');
      expect(result.isQualityGood).toBe(false);
      expect(result.gaps.some(g => g.includes('measure'))).toBe(true);
    });

    test('should accept north-star answer with metrics', () => {
      const goodAnswer = 'Our north star is reducing food waste by 50% across the restaurant industry, tracked via per-restaurant waste reduction percentage.';
      const result = assessAnswerQuality(goodAnswer, 'north-star');
      expect(result.isQualityGood).toBe(true);
      expect(result.gaps).toHaveLength(0);
    });

    test('should check for vision keywords', () => {
      const answer = 'We want to be successful.';
      const result = assessAnswerQuality(answer, 'vision');
      expect(result.isQualityGood).toBe(false);
      expect(result.gaps.some(g => g.includes('picture') || g.includes('change'))).toBe(true);
    });

    test('should accept vision answer with future state', () => {
      const goodAnswer = 'In the future, every restaurant uses AI to predict spoilage patterns, transforming how they manage inventory and reducing waste by half.';
      const result = assessAnswerQuality(goodAnswer, 'vision');
      expect(result.isQualityGood).toBe(true);
      expect(result.gaps).toHaveLength(0);
    });

    test('should check for goal timeline and milestones', () => {
      const answer = 'We want to grow our business significantly.';
      const result = assessAnswerQuality(answer, 'goal');
      expect(result.isQualityGood).toBe(false);
      expect(result.gaps.some(g => g.includes('timeframe'))).toBe(true);
    });

    test('should accept goal answer with timeline and milestones', () => {
      const goodAnswer = 'In 12 months, we want to acquire 100 restaurant customers and achieve $500k ARR, with quarterly milestones of 20, 40, 70 customers.';
      const result = assessAnswerQuality(goodAnswer, 'goal');
      expect(result.isQualityGood).toBe(true);
      expect(result.gaps).toHaveLength(0);
    });

    test('should check for why-us-now team and timing keywords', () => {
      const answer = 'We are positioned well.';
      const result = assessAnswerQuality(answer, 'why-us-now');
      expect(result.isQualityGood).toBe(false);
      expect(result.gaps.some(g => g.includes('team') || g.includes('timing'))).toBe(true);
    });

    test('should accept why-us-now answer with team and timing', () => {
      const goodAnswer = 'Our founding team has 15 years in restaurant tech and AI. Market timing is perfect: restaurants are now open to AI solutions and margins are tightening, creating urgency.';
      const result = assessAnswerQuality(goodAnswer, 'why-us-now');
      expect(result.isQualityGood).toBe(true);
      expect(result.gaps).toHaveLength(0);
    });

    test('should return at most 2-3 gaps for refinement', () => {
      const answer = 'We help.';
      const result = assessAnswerQuality(answer, 'problem');
      expect(result.gaps.length).toBeGreaterThan(0);
    });
  });

  describe('getFollowUpQuestions', () => {
    test('should return empty array for good quality answer', () => {
      const goodAnswer =
        'We help restaurants reduce food waste by tracking spoilage. This is a real pain today for restaurant owners who struggle with inventory management.';
      const followUps = getFollowUpQuestions(goodAnswer, 'problem');
      expect(followUps).toHaveLength(0);
    });

    test('should return follow-up questions based on gaps', () => {
      const answer = 'We help businesses.';
      const followUps = getFollowUpQuestions(answer, 'problem');
      expect(followUps.length).toBeGreaterThan(0);
      expect(followUps.length).toBeLessThanOrEqual(2);
      expect(typeof followUps[0]).toBe('string');
    });

    test('should return at most 2 follow-ups', () => {
      const shortAnswer = 'hi';
      const followUps = getFollowUpQuestions(shortAnswer, 'problem');
      expect(followUps.length).toBeLessThanOrEqual(2);
    });

    test('should provide specific follow-up for north-star', () => {
      const answer = 'We want to succeed.';
      const followUps = getFollowUpQuestions(answer, 'north-star');
      expect(followUps.length).toBeGreaterThan(0);
      // Should include measurement-related question
      expect(
        followUps.some(q => q.toLowerCase().includes('measure'))
      ).toBe(true);
    });
  });
});
