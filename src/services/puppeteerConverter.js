// services/puppeteerConverter.js

const puppeteer = require('puppeteer');
const path = require('path');
const logger = require('../utils/logger');

/**
 * Converts a blog URL to PDF using Puppeteer
 * @param {string} url - The URL to convert
 * @param {number} timeout - Navigation timeout in milliseconds (default: 9000ms)
 * @returns {Promise<string>} - Path to the generated PDF
 */
async function blogToPDF(url, timeout = 9000) {
  let browser;
  
  try {
    logger.info(`[Puppeteer] Opening remote URL: ${url}`);
    
    // Launch browser
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Set navigation timeout
    page.setDefaultNavigationTimeout(timeout);
    page.setDefaultTimeout(timeout);
    
    // Navigate to URL with timeout
    await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: timeout
    });
    
    // Generate unique filename
    const timestamp = Date.now();
    const outputPath = path.join(__dirname, '..', '..', 'temp', `blog-${timestamp}.pdf`);
    
    // Generate PDF
    await page.pdf({
      path: outputPath,
      format: 'A4',
      printBackground: true,
      timeout: 2000 // PDF generation timeout
    });
    
    logger.info(`[Puppeteer] PDF saved to: ${outputPath}`);
    
    return outputPath;
    
  } catch (error) {
    if (error.name === 'TimeoutError' || error.message.includes('timeout')) {
      logger.error(`[Puppeteer] Navigation timeout for URL: ${url}`);
      throw new Error(`Navigation timeout exceeded ${timeout}ms. The page took too long to load.`);
    }
    
    logger.error(`[Puppeteer] Error generating PDF: ${error.message}`);
    throw error;
    
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = { blogToPDF };
