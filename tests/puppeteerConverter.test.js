// tests/puppeteerConverter.test.js

const puppeteer = require('puppeteer');
const { blogToPDF } = require('../src/services/puppeteerConverter');
const logger = require('../src/utils/logger');

jest.mock('puppeteer');
jest.mock('../src/utils/logger');

describe('puppeteerConverter Service', () => {
  let mockBrowser;
  let mockPage;

  beforeEach(() => {
    // Create mock page with all required methods
    mockPage = {
      goto: jest.fn(),
      pdf: jest.fn(),
      setDefaultNavigationTimeout: jest.fn(), // ✅ Add this
      setDefaultTimeout: jest.fn(),            // ✅ Add this
    };

    // Create mock browser
    mockBrowser = {
      newPage: jest.fn().mockResolvedValue(mockPage),
      close: jest.fn(),
    };

    // Mock puppeteer.launch
    puppeteer.launch.mockResolvedValue(mockBrowser);

    // Clear all mocks
    jest.clearAllMocks();
  });

  test('should successfully generate a PDF', async () => {
    const testUrl = 'https://example.com';
    const expectedPath = expect.stringContaining('temp/blog-');

    // Mock successful navigation
    mockPage.goto.mockResolvedValue();
    mockPage.pdf.mockResolvedValue();

    const result = await blogToPDF(testUrl);

    expect(result).toMatch(/temp\/blog-\d+\.pdf$/);
    expect(puppeteer.launch).toHaveBeenCalledWith({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    expect(mockPage.setDefaultNavigationTimeout).toHaveBeenCalledWith(9000);
    expect(mockPage.setDefaultTimeout).toHaveBeenCalledWith(9000);
    expect(mockPage.goto).toHaveBeenCalledWith(testUrl, {
      waitUntil: 'networkidle2',
      timeout: 9000
    });
    expect(mockPage.pdf).toHaveBeenCalledWith({
      path: expect.stringContaining('temp/blog-'),
      format: 'A4',
      printBackground: true,
      timeout: 2000
    });
    expect(mockBrowser.close).toHaveBeenCalled();
  });

  test('should throw an error if puppeteer.goto fails', async () => {
    const testUrl = 'https://example.com';
    const mockError = new Error('Navigation failed');

    // Mock failed navigation
    mockPage.goto.mockRejectedValue(mockError);

    await expect(blogToPDF(testUrl)).rejects.toThrow('Navigation failed');

    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('[Puppeteer] Error generating PDF:')
    );
    expect(mockBrowser.close).toHaveBeenCalled();
  });

  test('should handle timeout errors', async () => {
    const testUrl = 'https://slow-site.com';
    const timeoutError = new Error('Navigation timeout of 9000 ms exceeded');
    timeoutError.name = 'TimeoutError';

    // Mock timeout error
    mockPage.goto.mockRejectedValue(timeoutError);

    await expect(blogToPDF(testUrl, 9000)).rejects.toThrow(/timeout exceeded/i);

    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('[Puppeteer] Navigation timeout')
    );
    expect(mockBrowser.close).toHaveBeenCalled();
  });

  test('should use custom timeout when provided', async () => {
    const testUrl = 'https://example.com';
    const customTimeout = 5000;

    mockPage.goto.mockResolvedValue();
    mockPage.pdf.mockResolvedValue();

    await blogToPDF(testUrl, customTimeout);

    expect(mockPage.setDefaultNavigationTimeout).toHaveBeenCalledWith(customTimeout);
    expect(mockPage.setDefaultTimeout).toHaveBeenCalledWith(customTimeout);
    expect(mockPage.goto).toHaveBeenCalledWith(testUrl, {
      waitUntil: 'networkidle2',
      timeout: customTimeout
    });
  });

  test('should close browser even if PDF generation fails', async () => {
    const testUrl = 'https://example.com';
    const mockError = new Error('PDF generation failed');

    mockPage.goto.mockResolvedValue();
    mockPage.pdf.mockRejectedValue(mockError);

    await expect(blogToPDF(testUrl)).rejects.toThrow('PDF generation failed');

    expect(mockBrowser.close).toHaveBeenCalled();
  });
});
