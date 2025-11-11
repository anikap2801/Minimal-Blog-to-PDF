// src/services/puppeteerConverter.js

// const puppeteer = require('puppeteer'); // <-- DELETE THIS LINE
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

/**
 * Generates a PDF from a URL using Puppeteer (full page screenshot).
 * @param {string} url - The blog URL to fetch.
 * @returns {Promise<string>} - The file path to the generated PDF.
 */
async function blogToPDF(url) {
  // --- THIS IS THE FIX ---
  // We require puppeteer *inside* the function.
  const puppeteer = require('puppeteer'); 
  // -----------------------

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
    
  const outputName = `blog_${Date.now()}.pdf`;
  const outputPath = path.join(__dirname, '..', '..', 'temp', outputName); 

  const tempDir = path.dirname(outputPath);
  if (!fs.existsSync(tempDir)){
    fs.mkdirSync(tempDir);
  }

  try {
    logger.info(`[Puppeteer] Opening remote URL: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle0' });

    logger.info(`[Puppeteer] Generating PDF at: ${outputPath}`);
    await page.pdf({ path: outputPath, format: 'A4' });
        
    return outputPath; 
        
  } catch (error) {
    logger.error('[Puppeteer] Error generating PDF:', error);
    throw error; 
  } finally {
    await browser.close(); 
  }
}

module.exports = { blogToPDF };