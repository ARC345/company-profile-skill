const fs = require('fs');
const path = require('path');
const {
  readMarkdownFile,
  writeMarkdownFile,
  getFilePath,
  companyExists,
  productExists,
  listProducts,
} = require('../file-utils');

// Mock process.cwd() for testing
const testDir = '/tmp/test-company-profile';

describe('File Utils Module', () => {
  beforeAll(() => {
    // Create test directory if it doesn't exist
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true });
    }
    // Mock process.cwd()
    jest.spyOn(process, 'cwd').mockReturnValue(testDir);
  });

  afterAll(() => {
    // Cleanup
    jest.restoreAllMocks();
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  test('getFilePath should return correct path for company section', () => {
    const filePath = getFilePath('problem');
    expect(filePath).toBe('company/problem.md');
  });

  test('getFilePath should return correct path for product section', () => {
    const filePath = getFilePath('solution', 'acme-crm');
    expect(filePath).toBe('company/products/acme-crm/solution.md');
  });

  test('readMarkdownFile should return not exists for non-existent file', () => {
    const result = readMarkdownFile('company/nonexistent.md');
    expect(result.exists).toBe(false);
    expect(result.frontmatter).toBeNull();
    expect(result.content).toBe('');
  });

  test('writeMarkdownFile should create file with YAML frontmatter', () => {
    const filePath = 'company/test-problem.md';
    const frontmatter = {
      title: 'Problem',
      section: 'company',
      depth: 1,
      status: 'initial',
    };
    const content = 'This is a test problem.';

    writeMarkdownFile(filePath, frontmatter, content);

    expect(fs.existsSync(path.join(testDir, filePath))).toBe(true);
  });

  test('readMarkdownFile should parse YAML frontmatter correctly', () => {
    const filePath = 'company/test-read.md';
    const frontmatter = {
      title: 'Test Title',
      section: 'company',
      depth: 2,
      status: 'iterating',
      tags: ['test', 'demo'],
    };
    const content = 'Test content here.';

    writeMarkdownFile(filePath, frontmatter, content);
    const result = readMarkdownFile(filePath);

    expect(result.exists).toBe(true);
    expect(result.frontmatter).not.toBeNull();
    expect(result.frontmatter.title).toBe('Test Title');
    expect(result.frontmatter.depth).toBe(2);
    expect(result.frontmatter.tags).toContain('test');
    expect(result.content).toBe(content);
  });

  test('writeMarkdownFile should create nested directories', () => {
    const filePath = 'company/products/test-product/solution.md';
    const frontmatter = { title: 'Solution' };
    const content = 'Solution content.';

    writeMarkdownFile(filePath, frontmatter, content);

    const fullPath = path.join(testDir, filePath);
    expect(fs.existsSync(fullPath)).toBe(true);
    expect(fs.existsSync(path.dirname(fullPath))).toBe(true);
  });

  test('companyExists should return false when company dir does not exist', () => {
    // Clean company dir if it exists from previous tests
    const companyPath = path.join(testDir, 'company');
    if (fs.existsSync(companyPath)) {
      fs.rmSync(companyPath, { recursive: true, force: true });
    }
    expect(companyExists()).toBe(false);
  });

  test('companyExists should return true when company dir exists', () => {
    const companyPath = path.join(testDir, 'company');
    if (!fs.existsSync(companyPath)) {
      fs.mkdirSync(companyPath, { recursive: true });
    }
    expect(companyExists()).toBe(true);
  });

  test('productExists should return false for non-existent product', () => {
    expect(productExists('nonexistent')).toBe(false);
  });

  test('productExists should return true for existing product', () => {
    const productDir = path.join(testDir, 'company/products/test-prod');
    fs.mkdirSync(productDir, { recursive: true });
    expect(productExists('test-prod')).toBe(true);
  });

  test('listProducts should return empty array when no products', () => {
    const testDir2 = '/tmp/test-company-profile-2';
    fs.mkdirSync(testDir2, { recursive: true });
    jest.spyOn(process, 'cwd').mockReturnValue(testDir2);

    const products = listProducts();
    expect(Array.isArray(products)).toBe(true);
    expect(products).toHaveLength(0);

    if (fs.existsSync(testDir2)) {
      fs.rmSync(testDir2, { recursive: true, force: true });
    }
  });

  test('listProducts should return all product directories', () => {
    const testDir3 = '/tmp/test-company-profile-3';
    const productsDir = path.join(testDir3, 'company/products');
    fs.mkdirSync(productsDir, { recursive: true });
    fs.mkdirSync(path.join(productsDir, 'product-a'), { recursive: true });
    fs.mkdirSync(path.join(productsDir, 'product-b'), { recursive: true });
    // Also create a file to ensure it's filtered out
    fs.writeFileSync(path.join(productsDir, 'readme.txt'), 'test');

    jest.spyOn(process, 'cwd').mockReturnValue(testDir3);
    const products = listProducts();

    expect(products).toContain('product-a');
    expect(products).toContain('product-b');
    expect(products).not.toContain('readme.txt');
    expect(products).toHaveLength(2);

    if (fs.existsSync(testDir3)) {
      fs.rmSync(testDir3, { recursive: true, force: true });
    }
  });

  test('readMarkdownFile should handle file without frontmatter', () => {
    // Use a temporary directory for this test
    const tempDir = '/tmp/test-no-frontmatter';
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    fs.mkdirSync(path.join(tempDir, 'company'), { recursive: true });
    jest.spyOn(process, 'cwd').mockReturnValue(tempDir);

    const filePath = 'company/no-frontmatter.md';
    fs.writeFileSync(path.join(tempDir, filePath), 'Just plain content without YAML.');

    const result = readMarkdownFile(filePath);
    expect(result.exists).toBe(true);
    expect(result.frontmatter).toBeNull();
    expect(result.content).toBe('Just plain content without YAML.');

    // Clean up
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
