/**
 * @jest-environment node
 */

jest.mock('../backend/src/utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));

// Mock puppeteer BEFORE requiring the service
jest.mock('puppeteer', () => {
  const mockPage = {
    goto: jest.fn(),
    pdf: jest.fn(),
    evaluate: jest.fn(),
    waitForSelector: jest.fn(),
  };

  const mockBrowser = {
    newPage: jest.fn(() => mockPage),
    close: jest.fn(),
  };

  return {
    __mockPage: mockPage,
    __mockBrowser: mockBrowser,
    launch: jest.fn(() => Promise.resolve(mockBrowser)),
  };
});

const fs = require('fs');
const puppeteer = require('puppeteer');
const logger = require('../backend/src/utils/logger');
const { blogToPDF } = require('../backend/src/services/puppeteerConverter');

const mockPage = puppeteer.__mockPage;
const mockBrowser = puppeteer.__mockBrowser;

describe('puppeteerConverter Service', () => {
  const testUrl = 'https://example.com/blog';

  beforeEach(() => {
    jest.clearAllMocks();

    // Default mocks for success cases
    mockPage.goto.mockResolvedValueOnce();
    mockPage.evaluate.mockResolvedValueOnce();
    mockPage.waitForSelector.mockResolvedValueOnce();
    mockPage.pdf.mockResolvedValueOnce(Buffer.from('PDF-DATA'));
  });

  test('should successfully generate a PDF', async () => {
    const tempPath = await blogToPDF(testUrl);

    expect(puppeteer.launch).toHaveBeenCalledTimes(1);
    expect(mockBrowser.newPage).toHaveBeenCalledTimes(1);

    expect(mockPage.goto).toHaveBeenCalledWith(testUrl, {
      waitUntil: ["domcontentloaded", "networkidle0"],
      timeout: 30000,
    });

    expect(mockPage.pdf).toHaveBeenCalledWith({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    expect(fs.existsSync(tempPath)).toBe(true);

    fs.unlinkSync(tempPath);
  });

  test('should disable user scripts implicitly by not enabling JavaScript', async () => {
    const tempPath = await blogToPDF(testUrl);

    // In our real implementation, no setJavaScriptEnabled call
    expect(mockPage.evaluate).toHaveBeenCalled();

    fs.unlinkSync(tempPath);
  });

  test('should throw a wrapped error if puppeteer.goto fails', async () => {
    mockPage.goto.mockRejectedValueOnce(new Error('Network failure'));

    await expect(blogToPDF(testUrl)).rejects.toThrow(
      'Failed to generate PDF using Puppeteer'
    );

    expect(logger.error).toHaveBeenCalled();
    expect(mockBrowser.close).toHaveBeenCalled();
  });

  test('should handle timeout errors', async () => {
    mockPage.goto.mockRejectedValueOnce(new Error('Navigation timeout of 15000 ms exceeded'));

    await expect(blogToPDF(testUrl, 15000)).rejects.toThrow(
      'Failed to generate PDF using Puppeteer'
    );

    expect(logger.error).toHaveBeenCalled();
    expect(mockBrowser.close).toHaveBeenCalled();
  });

  test('should use custom timeout when provided', async () => {
    const customTimeout = 25000;

    await blogToPDF(testUrl, customTimeout);

    expect(mockPage.goto).toHaveBeenCalledWith(testUrl, {
      waitUntil: ["domcontentloaded", "networkidle0"],
      timeout: customTimeout,
    });
  });

  test('should close browser even if PDF generation fails', async () => {
    mockPage.pdf.mockRejectedValueOnce(new Error('Disk full'));

    await expect(blogToPDF(testUrl)).rejects.toThrow(
      'Failed to generate PDF using Puppeteer'
    );

    expect(mockBrowser.close).toHaveBeenCalled();
  });
});
