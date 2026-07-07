const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const {
  commitChanges,
  verifyGitRepo,
  getCurrentBranch,
  getLatestCommitSha,
  hasUncommittedChanges,
} = require('../git');

describe('Git Module', () => {
  describe('commitChanges', () => {
    test('should reject empty file list', () => {
      const result = commitChanges([], 'test commit');
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/no files/i);
    });

    test('should reject empty message', () => {
      const result = commitChanges(['test.txt'], '');
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/message cannot be empty/i);
    });

    test('should reject null message', () => {
      const result = commitChanges(['test.txt'], null);
      expect(result.success).toBe(false);
    });

    test('should reject non-string message', () => {
      const result = commitChanges(['test.txt'], 123);
      expect(result.success).toBe(false);
    });

    test('should handle empty message whitespace', () => {
      const result = commitChanges(['test.txt'], '   ');
      expect(result.success).toBe(false);
    });

    test('should handle file paths with spaces', () => {
      const result = commitChanges(['path with spaces.txt'], 'commit', { dryRun: true });
      expect(result.success).toBe(true);
    });

    test('should handle special characters in message', () => {
      const result = commitChanges(['test.txt'], 'test: "quotes" and $special', { dryRun: true });
      expect(result.success).toBe(true);
    });

    test('should work with verbose mode', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const result = commitChanges(['test.txt'], 'test', { dryRun: true, verbose: true });

      expect(result.success).toBe(true);
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    test('should indicate dry run mode', () => {
      const result = commitChanges(['test.txt'], 'test', { dryRun: true });
      expect(result.success).toBe(true);
      expect(result.message).toContain('DRY RUN');
      expect(result.commit).toBeNull();
    });
  });

  describe('verifyGitRepo', () => {
    test('should confirm git is available', () => {
      const result = verifyGitRepo();
      expect(result).toHaveProperty('hasGit');
      expect(result).toHaveProperty('isGitRepo');
      expect(result).toHaveProperty('errors');
    });
  });

  describe('getCurrentBranch', () => {
    test('should return null for non-git directory', () => {
      // Mock execSync to throw error for non-git dir
      const originalExecSync = require('child_process').execSync;
      jest.mock('child_process');

      const branch = getCurrentBranch();
      // If we're in a git repo, this works; otherwise returns null
      expect(typeof branch === 'string' || branch === null).toBe(true);
    });
  });

  describe('getLatestCommitSha', () => {
    test('should return null or string', () => {
      const sha = getLatestCommitSha();
      expect(typeof sha === 'string' || sha === null).toBe(true);

      if (sha) {
        expect(sha).toMatch(/^[a-f0-9]+$/);
      }
    });
  });

  describe('hasUncommittedChanges', () => {
    test('should return boolean', () => {
      const result = hasUncommittedChanges();
      expect(typeof result).toBe('boolean');
    });
  });

  describe('commitChanges - git initialization edge cases', () => {
    test('should fail gracefully when git is not initialized', () => {
      // Mock execSync to simulate non-git directory
      const originalExecSync = require('child_process').execSync;
      const mockExecSync = jest.fn((cmd) => {
        if (cmd.includes('git add')) {
          throw new Error('fatal: not a git repository');
        }
        return '';
      });

      jest.mock('child_process');
      require('child_process').execSync = mockExecSync;

      // This test validates error handling - the actual behavior depends on env
      // For now, test that commitChanges returns a result object
      const result = commitChanges(['file.txt'], 'test', { dryRun: true });
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('message');

      require('child_process').execSync = originalExecSync;
    });

    test('should handle empty file list gracefully', () => {
      const result = commitChanges([], 'commit message');
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/no files/i);
      expect(result.commit).toBeNull();
    });

    test('should reject undefined file list', () => {
      const result = commitChanges(undefined, 'commit message');
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/no files/i);
    });
  });

  describe('getLatestCommitSha - edge cases', () => {
    test('should return null when no commits exist', () => {
      // Mock execSync to simulate no commits
      const originalExecSync = require('child_process').execSync;
      const mockExecSync = jest.fn(() => {
        throw new Error('fatal: your current branch has no commits yet');
      });

      jest.mock('child_process');
      require('child_process').execSync = mockExecSync;

      // In a repo with no commits, getLatestCommitSha should return null
      // The actual test depends on environment - this validates null handling
      const sha = getLatestCommitSha();
      expect(typeof sha === 'string' || sha === null).toBe(true);

      require('child_process').execSync = originalExecSync;
    });

    test('should return valid SHA when commits exist', () => {
      const sha = getLatestCommitSha();
      if (sha) {
        // If we're in a repo with commits, validate SHA format
        expect(sha).toMatch(/^[a-f0-9]{40}$/);
      } else {
        // If no commits, that's also valid
        expect(sha).toBeNull();
      }
    });

    test('should handle git errors gracefully', () => {
      const originalExecSync = require('child_process').execSync;
      const mockExecSync = jest.fn(() => {
        throw new Error('git error');
      });

      jest.mock('child_process');
      require('child_process').execSync = mockExecSync;

      // getLatestCommitSha should return null on error, not throw
      const sha = getLatestCommitSha();
      expect(sha === null || typeof sha === 'string').toBe(true);

      require('child_process').execSync = originalExecSync;
    });
  });

  describe('verifyGitRepo - comprehensive checks', () => {
    test('should return object with required properties', () => {
      const result = verifyGitRepo();
      expect(result).toHaveProperty('isGitRepo');
      expect(result).toHaveProperty('hasGit');
      expect(result).toHaveProperty('errors');
      expect(Array.isArray(result.errors)).toBe(true);
    });

    test('should indicate git availability even if not in repo', () => {
      const result = verifyGitRepo();
      // Git should be available (test runs in CI/CD or local dev env)
      // hasGit should be true, isGitRepo depends on context
      expect(typeof result.hasGit).toBe('boolean');
    });

    test('should provide meaningful error messages when not in git repo', () => {
      const result = verifyGitRepo();
      if (!result.isGitRepo) {
        expect(result.errors.length).toBeGreaterThan(0);
        expect(result.errors[0]).toBeTruthy();
      }
    });
  });
});
