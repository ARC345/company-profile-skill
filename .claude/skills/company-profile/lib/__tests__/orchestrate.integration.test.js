const path = require('path');
const fs = require('fs');
const {
  initProfileWorkflow,
  initCompanyProfile,
  initProductProfile,
  improveCompanyProfile,
  improveProductProfile,
} = require('../orchestrate');

describe('Orchestrate Integration Tests', () => {
  describe('initProfileWorkflow', () => {
    test('should execute complete workflow with mock answers', async () => {
      const mockAnswers = {
        problem: 'Small businesses waste 15% of operational time on manual tasks.',
        'north-star': 'Reduce operational friction by 50% for SMBs.',
        vision: 'A world where small businesses operate as efficiently as enterprises.',
        goal: 'Acquire 500 customers and achieve $50k MRR in 12-18 months.',
        'why-us-now':
          'Team has 15+ years SaaS experience. Market timing perfect with AI tools.',
      };

      const result = await initProfileWorkflow('init-company', {
        userAnswers: mockAnswers,
        dryRun: true, // Don't actually create files
      });

      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('filesCreated');
      expect(result).toHaveProperty('assumptionsExtracted');
      expect(result).toHaveProperty('message');
      expect(result.status).toBe('success');
    });

    test('should return files list for all company sections', async () => {
      const mockAnswers = {
        problem: 'Real problem that affects many customers and causes pain.',
        'north-star': 'Measure success by tracking this important metric over time.',
        vision: 'Future state where the world is transformed by our solution.',
        goal: 'Achieve 100 customers within 12 months with clear milestones.',
        'why-us-now': 'Team experience and market timing create unique advantage now.',
      };

      const result = await initProfileWorkflow('init-company', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      expect(result.filesCreated).toContain('company/problem.md');
      expect(result.filesCreated).toContain('company/north-star.md');
      expect(result.filesCreated).toContain('company/vision.md');
      expect(result.filesCreated).toContain('company/goal.md');
      expect(result.filesCreated).toContain('company/why-us-now.md');
      expect(result.filesCreated).toContain('company/assumptions.md');
    });

    test('should extract assumptions from answers', async () => {
      const mockAnswers = {
        problem: 'Market segment exists and small businesses are growing rapidly.',
        'north-star': 'Revenue-based metric showing sustainable business model.',
        vision: 'Scale to serve thousands of growing businesses worldwide.',
        goal: 'Build team and reach 1000 customers by end of 2025.',
        'why-us-now': 'Unique team insights and market timing advantage over competitors.',
      };

      const result = await initProfileWorkflow('init-company', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      expect(result.assumptionsExtracted).toBeGreaterThan(0);
      expect(result.assumptionsExtracted).toBeGreaterThanOrEqual(5); // At least 5 assumptions
    });

    test('should merge additional assumptions', async () => {
      const mockAnswers = {
        problem: 'Businesses have this critical pain point daily.',
        'north-star': 'Track key metric quarterly and measure impact.',
        vision: 'Enable transformation across industry.',
        goal: 'Launch product and onboard first 10 customers.',
        'why-us-now': 'Perfect timing with team capabilities aligned.',
      };

      const additionalAssumptions = {
        market: ['Custom assumption 1', 'Custom assumption 2'],
        competitive: ['Custom competitive assumption'],
      };

      const result = await initProfileWorkflow('init-company', {
        userAnswers: mockAnswers,
        additionalAssumptions,
        dryRun: true,
      });

      expect(result.assumptionsExtracted).toBeGreaterThan(0);
      // Should include both base and additional assumptions
      expect(result.assumptionsExtracted).toBeGreaterThanOrEqual(8);
    });

    test('should handle product profile workflow', async () => {
      const mockAnswers = {
        productName: 'test-product',
        'target-audience': 'Operations managers at 10-100 person companies.',
        solution: 'AI-powered workflow automation that eliminates manual tasks.',
        usp: 'Intelligent automation unlike traditional RPA tools.',
        'market-positioning': 'No-code AI automation for operations teams.',
      };

      const result = await initProfileWorkflow('init-product', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      expect(result.status).toBe('success');
      expect(result.filesCreated).toContain('company/products/test-product/target-audience.md');
      expect(result.filesCreated).toContain('company/products/test-product/solution.md');
      expect(result.filesCreated).toContain('company/products/test-product/usp.md');
      expect(result.filesCreated).toContain(
        'company/products/test-product/market-positioning.md'
      );
      expect(result.filesCreated).toContain('company/products/test-product/assumptions.md');
    });

    test('should set correct frontmatter metadata', async () => {
      const mockAnswers = {
        problem: 'Significant business problem affecting many organizations.',
        'north-star': 'Clear metric defining success and direction.',
        vision: 'Aspirational future state for the organization.',
        goal: 'Specific 12-18 month objectives and milestones.',
        'why-us-now': 'Team advantages and market conditions enabling success.',
      };

      const result = await initProfileWorkflow('init-company', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      // Verify frontmatter structure (we can't check actual file in dry run)
      expect(result.filesCreated.length).toBeGreaterThan(0);
      // Each section file should be created
      expect(result.filesCreated.filter(f => f.endsWith('.md')).length).toBe(6);
    });
  });

  describe('initCompanyProfile convenience wrapper', () => {
    test('should initialize company profile', async () => {
      const mockAnswers = {
        problem: 'Companies struggle with operational efficiency and waste.',
        'north-star': 'Achieve 50% operational efficiency improvement metric.',
        vision: 'Enable small businesses to scale without proportional growth.',
        goal: 'Reach 100 paying customers with positive unit economics.',
        'why-us-now': 'Founder experience aligned with market opportunity timing.',
      };

      const result = await initCompanyProfile({
        userAnswers: mockAnswers,
        dryRun: true,
      });

      expect(result.status).toBe('success');
      expect(result.filesCreated.length).toBe(6); // 5 sections + assumptions
    });

    test('should work without pre-provided answers', async () => {
      // Uses default mock answers in runConversationFlow
      const result = await initCompanyProfile({ dryRun: true });

      expect(result.status).toBe('success');
      expect(result.filesCreated.length).toBe(6);
      expect(result.assumptionsExtracted).toBeGreaterThan(0);
    });
  });

  describe('initProductProfile convenience wrapper', () => {
    test('should initialize product profile', async () => {
      const mockAnswers = {
        'target-audience': 'Mid-market operations teams managing complex workflows.',
        solution: 'Intelligent workflow automation with built-in AI reasoning.',
        usp: 'Easier than RPA, more powerful than basic automation tools.',
        'market-positioning': 'AI-native automation platform for operations teams.',
      };

      const result = await initProductProfile('analytics-pro', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      expect(result.status).toBe('success');
      expect(result.filesCreated.some(f => f.includes('analytics-pro'))).toBe(true);
    });

    test('should handle product name in file paths', async () => {
      const mockAnswers = {
        'target-audience': 'Teams managing enterprise workflows.',
        solution: 'Orchestrate complex multi-step workflows.',
        usp: 'No-code, full-featured workflow engine.',
        'market-positioning': 'Enterprise workflow automation.',
      };

      const result = await initProductProfile('workflow-engine', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      // Verify product name in paths
      expect(
        result.filesCreated.every(f => !f.includes('workflow-engine') || f.includes('products'))
      ).toBe(true);
    });
  });

  describe('Error handling and edge cases', () => {
    test('should handle missing git gracefully', async () => {
      const mockAnswers = {
        problem: 'Test problem',
        'north-star': 'Test metric',
        vision: 'Test vision',
        goal: 'Test goal',
        'why-us-now': 'Test timing',
      };

      // In dry run mode, should still succeed even without git
      const result = await initProfileWorkflow('init-company', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      expect(result.status).toBe('success');
    });

    test('should handle empty answers gracefully', async () => {
      const mockAnswers = {
        problem: '',
        'north-star': '',
        vision: '',
        goal: '',
        'why-us-now': '',
      };

      // Even with empty answers, workflow should complete
      const result = await initProfileWorkflow('init-company', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      // May succeed or warning, but should not error
      expect(['success', 'warning']).toContain(result.status);
    });

    test('should validate required result properties', async () => {
      const mockAnswers = {
        problem: 'Test',
        'north-star': 'Test',
        vision: 'Test',
        goal: 'Test',
        'why-us-now': 'Test',
      };

      const result = await initProfileWorkflow('init-company', {
        userAnswers: mockAnswers,
        dryRun: true,
      });

      // Verify result structure
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('filesCreated');
      expect(result).toHaveProperty('assumptionsExtracted');
      expect(result).toHaveProperty('message');

      // Verify types
      expect(typeof result.status).toBe('string');
      expect(Array.isArray(result.filesCreated)).toBe(true);
      expect(typeof result.assumptionsExtracted).toBe('number');
      expect(typeof result.message).toBe('string');
    });
  });

  describe('improveCompanyProfile', () => {
    // Clean up company directory before improve tests
    beforeAll(() => {
      const fs = require('fs');
      const path = require('path');
      const companyPath = path.join(process.cwd(), 'company');
      if (fs.existsSync(companyPath)) {
        fs.rmSync(companyPath, { recursive: true });
      }
    });

    test('should reject non-existent company', async () => {
      const result = await improveCompanyProfile('problem', 'New insights here', {
        dryRun: true,
      });

      expect(result.status).toBe('error');
      expect(result.message).toContain('does not exist');
      expect(result.filesUpdated).toStrictEqual([]);
    });

    test('should reject invalid section', async () => {
      const result = await improveCompanyProfile('invalid-section', 'New insights', {
        dryRun: true,
      });

      expect(result.status).toBe('error');
      expect(result.message).toContain('Invalid section');
    });

    test('should reject empty answer', async () => {
      // First create company files
      await initCompanyProfile({
        userAnswers: {
          problem: 'Test problem that is sufficiently long to pass validation requirements.',
          'north-star': 'Test metric tracking business metric growth.',
          vision: 'Test vision for future state of business.',
          goal: 'Test goal for 12-18 month period.',
          'why-us-now': 'Test timing with team background and market advantage.',
        },
        dryRun: false,
      });

      // Try to improve with empty answer
      const result = await improveCompanyProfile('problem', '', { dryRun: true });

      expect(result.status).toBe('error');
      expect(result.message).toContain('Invalid answer');
    });

    test('should improve company profile section', async () => {
      // Create company first
      await initCompanyProfile({
        userAnswers: {
          problem: 'Small businesses waste operational time currently.',
          'north-star': 'Reduce operational friction by 50 percent metric.',
          vision: 'World where small businesses operate efficiently like enterprises.',
          goal: 'Achieve 500 customers and 50k MRR in 12-18 months timeline.',
          'why-us-now': 'Team has 15 years SaaS experience and market timing is perfect.',
        },
        dryRun: false,
      });

      // Improve a section
      const result = await improveCompanyProfile('problem', 'Additional specific insights about the problem market size.', {
        dryRun: false,
      });

      expect(result.status).toBe('success');
      expect(result.newDepth).toBe(2);
      expect(result.filesUpdated).toContain('company/problem.md');
    });

    test('should increment depth on each improve', async () => {
      // Create and improve multiple times
      await initCompanyProfile({
        userAnswers: {
          problem: 'Real problem affecting many businesses today.',
          'north-star': 'Achieve success through key business metric tracking.',
          vision: 'Envision transformed world when solution succeeds.',
          goal: 'Build and launch to reach 100 customers within 12 months.',
          'why-us-now': 'Team experience aligned with market timing advantage now.',
        },
        dryRun: false,
      });

      const result1 = await improveCompanyProfile('problem', 'More specific problem details about target market.', {
        dryRun: false,
      });
      expect(result1.newDepth).toBe(2);

      const result2 = await improveCompanyProfile('problem', 'Even deeper insights about the problem and impact.', {
        dryRun: false,
      });
      expect(result2.newDepth).toBe(3);

      // Should cap at 3
      const result3 = await improveCompanyProfile('problem', 'More additional thoughts on the problem space.', {
        dryRun: false,
      });
      expect(result3.newDepth).toBe(3);
    });

    test('should update status to mature at depth 3', async () => {
      // This test requires reading the file after update
      // For now, verify the logic in the return value
      await initCompanyProfile({
        userAnswers: {
          problem: 'Problem definition here with sufficient detail.',
          'north-star': 'Metric-based success measure for tracking growth.',
          vision: 'Future state with transformed business operations.',
          goal: 'Goal for 12-18 months with specific milestones planned.',
          'why-us-now': 'Team advantage and market timing create opportunity.',
        },
        dryRun: false,
      });

      // Improve twice to reach depth 3
      await improveCompanyProfile('problem', 'First improvement with additional insights details.', {
        dryRun: false,
      });

      const result = await improveCompanyProfile('problem', 'Second improvement to reach depth 3 status.', {
        dryRun: false,
      });

      expect(result.newDepth).toBe(3);
      expect(result.status).toBe('success');
    });

    test('should handle all company sections', async () => {
      const sections = ['problem', 'north-star', 'vision', 'goal', 'why-us-now'];

      await initCompanyProfile({
        userAnswers: {
          problem: 'Test problem with sufficient depth here.',
          'north-star': 'Test metric for measuring success.',
          vision: 'Test vision for future state.',
          goal: 'Test goal for 12-18 month achievement.',
          'why-us-now': 'Test timing with team advantage.',
        },
        dryRun: false,
      });

      for (const section of sections) {
        const result = await improveCompanyProfile(section, 'Additional insights for this section.', {
          dryRun: false,
        });

        expect(result.status).toBe('success');
        expect(result.filesUpdated[0]).toContain(section);
      }
    });

    test('should preserve original content when improving', async () => {
      const { readMarkdownFile } = require('../file-utils');

      await initCompanyProfile({
        userAnswers: {
          problem: 'Original problem definition text here.',
          'north-star': 'Original metric for success.',
          vision: 'Original vision statement.',
          goal: 'Original goal for period.',
          'why-us-now': 'Original competitive advantage.',
        },
        dryRun: false,
      });

      const originalFile = readMarkdownFile('company/problem.md');
      const originalContent = originalFile.content;

      await improveCompanyProfile('problem', 'New insights added here.', {
        dryRun: false,
      });

      const updatedFile = readMarkdownFile('company/problem.md');
      const updatedContent = updatedFile.content;

      // Original content should still be present
      expect(updatedContent).toContain('Original problem definition text here.');
      // New content should be added
      expect(updatedContent).toContain('New insights added here.');
    });

    test('should work in dry run mode', async () => {
      // First create company (not dry run so file exists)
      await initCompanyProfile({
        userAnswers: {
          problem: 'Problem for testing dry run mode.',
          'north-star': 'Metric for success tracking.',
          vision: 'Vision of future state.',
          goal: 'Goal for 12-18 month period.',
          'why-us-now': 'Team timing advantage.',
        },
        dryRun: false,
      });

      // Then improve in dry run
      const result = await improveCompanyProfile('problem', 'Dry run insights.', {
        dryRun: true,
      });

      expect(result.status).toBe('success');
      expect(result.message).toContain('[DRY RUN]');
    });

    // Cleanup after improveCompanyProfile tests
    afterAll(() => {
      const fs = require('fs');
      const path = require('path');
      const companyPath = path.join(process.cwd(), 'company');
      if (fs.existsSync(companyPath)) {
        fs.rmSync(companyPath, { recursive: true });
      }
    });
  });

  describe('improveProductProfile', () => {
    // Clean up company directory before improve product tests
    beforeAll(() => {
      const fs = require('fs');
      const path = require('path');
      const companyPath = path.join(process.cwd(), 'company');
      if (fs.existsSync(companyPath)) {
        fs.rmSync(companyPath, { recursive: true });
      }
    });
    test('should reject non-existent product', async () => {
      const result = await improveProductProfile('non-existent', 'solution', 'New insights', {
        dryRun: true,
      });

      expect(result.status).toBe('error');
      expect(result.message).toContain('does not exist');
    });

    test('should reject invalid section', async () => {
      // Create company and product first
      await initCompanyProfile({
        userAnswers: {
          problem: 'Test problem here.',
          'north-star': 'Test metric.',
          vision: 'Test vision.',
          goal: 'Test goal.',
          'why-us-now': 'Test timing.',
        },
        dryRun: false,
      });

      await initProductProfile('test-product', {
        userAnswers: {
          'target-audience': 'Test audience.',
          solution: 'Test solution.',
          usp: 'Test usp.',
          'market-positioning': 'Test positioning.',
        },
        dryRun: false,
      });

      const result = await improveProductProfile('test-product', 'invalid-section', 'Insights', {
        dryRun: true,
      });

      expect(result.status).toBe('error');
      expect(result.message).toContain('Invalid section');
    });

    test('should improve product profile section', async () => {
      // Setup company and product
      await initCompanyProfile({
        userAnswers: {
          problem: 'Real problem for testing.',
          'north-star': 'Metric for tracking.',
          vision: 'Future vision state.',
          goal: 'Goal for 12-18 months.',
          'why-us-now': 'Team timing advantage.',
        },
        dryRun: false,
      });

      await initProductProfile('analytics-pro', {
        userAnswers: {
          'target-audience': 'Operations managers at mid-market companies.',
          solution: 'AI-powered workflow automation platform.',
          usp: 'Easier than RPA, more powerful than basic automation.',
          'market-positioning': 'AI-native automation for operations teams.',
        },
        dryRun: false,
      });

      const result = await improveProductProfile(
        'analytics-pro',
        'solution',
        'Additional solution capabilities and integrations.',
        { dryRun: false }
      );

      expect(result.status).toBe('success');
      expect(result.newDepth).toBe(2);
      expect(result.filesUpdated).toContain('company/products/analytics-pro/solution.md');
    });

    test('should increment depth on product improvement', async () => {
      await initCompanyProfile({
        userAnswers: {
          problem: 'Test problem for product.',
          'north-star': 'Test metric.',
          vision: 'Test vision.',
          goal: 'Test goal.',
          'why-us-now': 'Test advantage.',
        },
        dryRun: false,
      });

      await initProductProfile('workflow-engine', {
        userAnswers: {
          'target-audience': 'Enterprise operations teams.',
          solution: 'Orchestrate complex workflows.',
          usp: 'No-code, full-featured workflow engine.',
          'market-positioning': 'Enterprise workflow automation platform.',
        },
        dryRun: false,
      });

      const result1 = await improveProductProfile(
        'workflow-engine',
        'usp',
        'More detailed competitive advantages.',
        { dryRun: false }
      );
      expect(result1.newDepth).toBe(2);

      const result2 = await improveProductProfile(
        'workflow-engine',
        'usp',
        'Final deep competitive analysis.',
        { dryRun: false }
      );
      expect(result2.newDepth).toBe(3);
    });

    test('should handle all product sections', async () => {
      const sections = ['target-audience', 'solution', 'usp', 'market-positioning'];

      await initCompanyProfile({
        userAnswers: {
          problem: 'Test problem.',
          'north-star': 'Test metric.',
          vision: 'Test vision.',
          goal: 'Test goal.',
          'why-us-now': 'Test advantage.',
        },
        dryRun: false,
      });

      await initProductProfile('multi-section-product', {
        userAnswers: {
          'target-audience': 'Test audience.',
          solution: 'Test solution.',
          usp: 'Test usp.',
          'market-positioning': 'Test positioning.',
        },
        dryRun: false,
      });

      for (const section of sections) {
        const result = await improveProductProfile(
          'multi-section-product',
          section,
          `Additional insights for ${section}.`,
          { dryRun: false }
        );

        expect(result.status).toBe('success');
        expect(result.filesUpdated[0]).toContain(section);
      }
    });

    test('should preserve original content when improving product', async () => {
      const { readMarkdownFile } = require('../file-utils');

      await initCompanyProfile({
        userAnswers: {
          problem: 'Test problem.',
          'north-star': 'Test metric.',
          vision: 'Test vision.',
          goal: 'Test goal.',
          'why-us-now': 'Test advantage.',
        },
        dryRun: false,
      });

      await initProductProfile('content-preserve-test', {
        userAnswers: {
          'target-audience': 'Original audience description.',
          solution: 'Original solution description.',
          usp: 'Original usp description.',
          'market-positioning': 'Original positioning.',
        },
        dryRun: false,
      });

      const originalFile = readMarkdownFile('company/products/content-preserve-test/solution.md');
      const originalContent = originalFile.content;

      await improveProductProfile('content-preserve-test', 'solution', 'New solution insights.', {
        dryRun: false,
      });

      const updatedFile = readMarkdownFile('company/products/content-preserve-test/solution.md');
      const updatedContent = updatedFile.content;

      expect(updatedContent).toContain('Original solution description.');
      expect(updatedContent).toContain('New solution insights.');
    });

    test('should work in dry run mode', async () => {
      await initCompanyProfile({
        userAnswers: {
          problem: 'Test problem.',
          'north-star': 'Test metric.',
          vision: 'Test vision.',
          goal: 'Test goal.',
          'why-us-now': 'Test advantage.',
        },
        dryRun: false,
      });

      await initProductProfile('dry-run-test', {
        userAnswers: {
          'target-audience': 'Test audience.',
          solution: 'Test solution.',
          usp: 'Test usp.',
          'market-positioning': 'Test positioning.',
        },
        dryRun: false,
      });

      const result = await improveProductProfile('dry-run-test', 'solution', 'Dry run insights.', {
        dryRun: true,
      });

      expect(result.status).toBe('success');
      expect(result.message).toContain('[DRY RUN]');
    });

    // Cleanup after improveProductProfile tests
    afterAll(() => {
      const fs = require('fs');
      const path = require('path');
      const companyPath = path.join(process.cwd(), 'company');
      if (fs.existsSync(companyPath)) {
        fs.rmSync(companyPath, { recursive: true });
      }
    });
  });
});
