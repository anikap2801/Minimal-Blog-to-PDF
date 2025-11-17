// controllers/blogController.js
const URLSanitizer = require('../utils/urlSanitizer');
const { fetchBlogContent } = require('../services/blogFetcher');
const { extractMainContent, generatePDF } = require('../utils/pdfProcessor');
const { blogToPDF } = require('../services/puppeteerConverter');
const logger = require('../utils/logger');
const fs = require('fs');

const sanitizer = new URLSanitizer();

/**
 * Generate PDF using PDFKit (text-only)
 */
const convertBlogToPdfKit = async (req, res) => {
  const { url } = req.body;
  
  // Sanitize the URL
  const result = sanitizer.sanitizeURL(url);
  
  if (!result.isValid) {
    logger.warn(`[PDF-Kit] URL sanitization failed: ${result.error}. URL: ${url}`);
    return res.status(400).json({ error: result.error });
  }

  try {
    // Step 1: Fetch using sanitized URL
    logger.info(`[PDF-Kit] Fetching article from: ${result.sanitizedUrl}`);
    const html = await fetchBlogContent(result.sanitizedUrl);
    
    // Step 2: Extract Text
    const paragraphs = extractMainContent(html);
    logger.info(`[PDF-Kit] Extracted ${paragraphs.length} paragraphs.`);
    
    // Step 3: Generate PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="article.pdf"');
    generatePDF(paragraphs, res);
    
  } catch (error) {
    logger.error(`[PDF-Kit] Error in PDF generation process: ${error.message}`, error);
    res.status(500).json({ message: 'Server error while processing PDF' });
  }
};

/**
 * Convert blog to PDF using Puppeteer (full-page)
 */
const convertBlogToPuppeteer = async (req, res) => {
  const { url } = req.body;
  
  // Sanitize the URL
  const result = sanitizer.sanitizeURL(url);
  
  if (!result.isValid) {
    logger.warn(`[Puppeteer] URL sanitization failed: ${result.error}. URL: ${url}`);
    return res.status(400).json({ error: result.error });
  }

  try {
    logger.info(`[Puppeteer] Starting conversion for: ${result.sanitizedUrl}`);
    
    // Generate PDF using Puppeteer with sanitized URL
    const outputPath = await blogToPDF(result.sanitizedUrl);
    
    // Send the file to the user
    logger.info(`[Puppeteer] Sending file to user: ${outputPath}`);
    res.download(outputPath, 'blog.pdf', (err) => {
      if (err) {
        logger.error('[Puppeteer] Error sending file to user:', err);
      }
      
      // Delete temporary file
      fs.unlink(outputPath, (unlinkErr) => {
        if (unlinkErr) {
          logger.error(`[Puppeteer] Error deleting temp file: ${outputPath}`, unlinkErr);
        } else {
          logger.info(`[Puppeteer] Cleaned up temp file: ${outputPath}`);
        }
      });
    });
    
  } catch (error) {
    logger.error(`[Puppeteer] Error in conversion: ${error.message}`, error);
    res.status(500).json({ message: 'Server error during PDF conversion' });
  }
};

module.exports = {
  convertBlogToPdfKit,
  convertBlogToPuppeteer
};
