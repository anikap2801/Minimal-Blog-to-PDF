// --- 1. MOCK PUPPETEER FIRST ---
jest.mock('puppeteer', () => ({
  launch: jest.fn(),
}));

// --- 2. NOW, import the service ---
// --- PATH FIX: Changed from ./ to ../ ---
const { blogToPDF } = require('../src/services/puppeteerConverter');

// --- 3. Import the rest of the mocks ---
const puppeteer = require('puppeteer'); 
const fs = require('fs');
// --- PATH FIX: Changed from ./ to ../ ---
const logger = require('../src/utils/logger');

// --- Mock other dependencies ---
jest.mock('fs');
// --- PATH FIX: Changed from ./ to ../ ---
jest.mock('../src/utils/logger'); 

describe('puppeteerConverter Service', () => {

  // Create mock functions for all the puppeteer steps
  const mockPage = {
    goto: jest.fn(),
    pdf: jest.fn(),
  };
  const mockBrowser = {
    newPage: jest.fn().mockResolvedValue(mockPage),
    close: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    puppeteer.launch.mockResolvedValue(mockBrowser);
    fs.existsSync.mockReturnValue(true); 
  });

  test('should successfully generate a PDF', async () => {
    const testUrl = 'http://example.com';
    
    await blogToPDF(testUrl);

    expect(puppeteer.launch).toHaveBeenCalledTimes(1);
    expect(mockPage.goto).toHaveBeenCalledWith(testUrl, { waitUntil: 'networkidle0' });
    expect(mockPage.pdf).toHaveBeenCalledWith(expect.objectContaining({
      format: 'A4',
    }));
    expect(mockBrowser.close).toHaveBeenCalledTimes(1);
    
    expect(logger.info).toHaveBeenCalledWith(
      expect.stringContaining('[Puppeteer] Opening remote URL:')
    );
  });

  test('should throw an error if puppeteer.goto fails', async () => {
    const testUrl = 'http://fail.com';
    const mockError = new Error('Failed to navigate');
    
    mockPage.goto.mockRejectedValue(mockError);

    await expect(blogToPDF(testUrl)).rejects.toThrow(mockError);

    expect(logger.error).toHaveBeenCalledWith('[Puppeteer] Error generating PDF:', mockError);
    expect(mockBrowser.close).toHaveBeenCalledTimes(1);
  });
});