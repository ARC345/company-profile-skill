/**
 * Git integration for committing changes
 * Handles staging and committing file changes with proper error handling
 */

const { execSync } = require('child_process');

/**
 * Commit file changes to git
 * Stages files and creates a commit with the provided message
 *
 * @param {string[]} filePaths - Files to add (relative paths)
 * @param {string} message - Commit message
 * @param {object} options - { dryRun?: boolean, verbose?: boolean }
 * @returns {object} { success, message, commit }
 */
function commitChanges(filePaths, message, options = {}) {
  const { dryRun = false, verbose = false } = options;

  if (!filePaths || filePaths.length === 0) {
    return {
      success: false,
      message: 'No files to commit',
      commit: null,
    };
  }

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return {
      success: false,
      message: 'Commit message cannot be empty',
      commit: null,
    };
  }

  try {
    // Build git add command
    const escapedPaths = filePaths.map(p => `"${p.replace(/"/g, '\\"')}"`).join(' ');
    const addCommand = `git add ${escapedPaths}`;

    if (verbose) {
      console.log(`[git] Running: ${addCommand}`);
    }

    if (!dryRun) {
      execSync(addCommand, { stdio: 'inherit' });
    }

    // Build git commit command
    const escapedMessage = message.replace(/"/g, '\\"');
    const commitCommand = `git commit -m "${escapedMessage}"`;

    if (verbose) {
      console.log(`[git] Running: ${commitCommand}`);
    }

    if (!dryRun) {
      const result = execSync(commitCommand, { stdio: 'pipe', encoding: 'utf-8' });
      return {
        success: true,
        message: `✓ Committed: ${message}`,
        commit: result.trim(),
      };
    }

    return {
      success: true,
      message: `[DRY RUN] Would commit: ${message}`,
      commit: null,
    };
  } catch (error) {
    // Distinguish between "nothing to commit" (not an error) and real errors
    if (error.message && error.message.includes('nothing to commit')) {
      return {
        success: true,
        message: 'No changes to commit (working tree clean)',
        commit: null,
      };
    }

    return {
      success: false,
      message: `Git error: ${error.message}`,
      commit: null,
    };
  }
}

/**
 * Verify that git is available and repo is initialized
 *
 * @returns {object} { isGitRepo, hasGit, errors }
 */
function verifyGitRepo() {
  const errors = [];

  try {
    execSync('git --version', { stdio: 'pipe' });
  } catch (e) {
    errors.push('Git is not installed or not in PATH');
    return { isGitRepo: false, hasGit: false, errors };
  }

  try {
    execSync('git rev-parse --git-dir', { stdio: 'pipe' });
    return { isGitRepo: true, hasGit: true, errors: [] };
  } catch (e) {
    errors.push('Not a git repository. Run "git init" first.');
    return { isGitRepo: false, hasGit: true, errors };
  }
}

/**
 * Get the current git branch name
 *
 * @returns {string|null} Branch name or null if not in a git repo
 */
function getCurrentBranch() {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', {
      stdio: 'pipe',
      encoding: 'utf-8',
    });
    return branch.trim();
  } catch (e) {
    return null;
  }
}

/**
 * Get the latest commit SHA
 *
 * @returns {string|null} Commit SHA or null if no commits
 */
function getLatestCommitSha() {
  try {
    const sha = execSync('git rev-parse HEAD', {
      stdio: 'pipe',
      encoding: 'utf-8',
    });
    return sha.trim();
  } catch (e) {
    return null;
  }
}

/**
 * Check if there are uncommitted changes
 *
 * @returns {boolean}
 */
function hasUncommittedChanges() {
  try {
    const status = execSync('git status --porcelain', {
      stdio: 'pipe',
      encoding: 'utf-8',
    });
    return status.trim().length > 0;
  } catch (e) {
    return false;
  }
}

module.exports = {
  commitChanges,
  verifyGitRepo,
  getCurrentBranch,
  getLatestCommitSha,
  hasUncommittedChanges,
};
