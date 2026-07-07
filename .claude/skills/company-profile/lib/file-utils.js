/**
 * File utilities for reading and writing markdown files with YAML frontmatter
 */

const fs = require('fs');
const path = require('path');

let yaml;
try {
  yaml = require('js-yaml');
} catch (e) {
  console.error('Error: js-yaml package not found. Install with: npm install js-yaml');
  process.exit(1);
}

const { DEFAULT_FRONTMATTER } = require('./constants');

/**
 * Read markdown file with YAML frontmatter
 * @param {string} filePath - Relative path to file
 * @returns {object} { frontmatter, content, exists }
 */
function readMarkdownFile(filePath) {
  const absolutePath = path.join(process.cwd(), filePath);

  if (!fs.existsSync(absolutePath)) {
    return { frontmatter: null, content: '', exists: false };
  }

  const fileContent = fs.readFileSync(absolutePath, 'utf-8');

  // Parse frontmatter: ---\nYAML\n---\nContent
  const frontmatterMatch = fileContent.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

  if (!frontmatterMatch) {
    // No frontmatter found
    return { frontmatter: null, content: fileContent, exists: true };
  }

  const frontmatter = yaml.load(frontmatterMatch[1]);
  const content = frontmatterMatch[2].trim();

  return { frontmatter, content, exists: true };
}

/**
 * Write markdown file with YAML frontmatter
 * @param {string} filePath - Relative path to file
 * @param {object} frontmatter - YAML frontmatter object
 * @param {string} content - Markdown content
 */
function writeMarkdownFile(filePath, frontmatter, content) {
  const absolutePath = path.join(process.cwd(), filePath);
  const dirPath = path.dirname(absolutePath);

  // Ensure directory exists
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  // Serialize frontmatter + content
  const yamlStr = yaml.dump(frontmatter, { lineWidth: -1 });
  const fileContent = `---\n${yamlStr}---\n\n${content}`;

  fs.writeFileSync(absolutePath, fileContent, 'utf-8');
}

/**
 * Get standard file path for company/product section
 * @param {string} section - Section name (e.g., 'north-star', 'solution')
 * @param {string?} productName - Optional product name
 * @returns {string} Relative file path
 */
function getFilePath(section, productName = null) {
  if (productName) {
    return `company/products/${productName}/${section}.md`;
  }
  return `company/${section}.md`;
}

/**
 * Check if company profile exists
 * @returns {boolean}
 */
function companyExists() {
  return fs.existsSync(path.join(process.cwd(), 'company'));
}

/**
 * Check if product profile exists
 * @param {string} productName
 * @returns {boolean}
 */
function productExists(productName) {
  return fs.existsSync(path.join(process.cwd(), `company/products/${productName}`));
}

/**
 * Get list of existing products
 * @returns {string[]} Array of product names
 */
function listProducts() {
  const productsDir = path.join(process.cwd(), 'company/products');
  if (!fs.existsSync(productsDir)) {
    return [];
  }
  return fs.readdirSync(productsDir).filter(
    f => fs.statSync(path.join(productsDir, f)).isDirectory()
  );
}

module.exports = {
  readMarkdownFile,
  writeMarkdownFile,
  getFilePath,
  companyExists,
  productExists,
  listProducts,
};
