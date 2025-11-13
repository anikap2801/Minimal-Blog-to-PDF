// src/routes/pdfRoutes.js

const express = require('express');
const router = express.Router();
const fs = require('fs');

// --- Services ---
const { fetchBlogContent } = require('../services/blogFetcher');
const { extractMainContent, generatePDF } = require('../utils/pdfProcessor');
const logger = require('../utils/logger');
const { blogToPDF } = require('../services/puppeteerConverter');

// --- URL Sanitizer ---
const URLSanitizer = require('../utils/urlSanitizer');
const sanitizer = new URLSanitizer();

// ==========================================================
// TIMEOUT MIDDLEWARE (10 seconds)
// ==========================================================
const setRequestTimeout = (req, res, next) => {
  // Set timeout to 10 seconds
  req.setTimeout(10000);
  res.setTimeout(10000);
  
  // Track if response has been sent
  let timeoutSent = false;
  
  const timeoutId = setTimeout(() => {
    if (!res.headersSent && !timeoutSent) {
      timeoutSent = true;
      logger.warn(`[TIMEOUT] Request timeout after 10 seconds for URL: ${req.body.url}`);
      res.status(408).json({ 
        message: 'Request timeout. PDF generation took longer than 10 seconds. Please try again or use a simpler page.' 
      });
    }
  }, 10000);
  
  // Clear timeout when response finishes
  res.on('finish', () => {
    clearTimeout(timeoutId);
  });
  
  next();
};

// ==========================================================
// ROUTE 1: /api/pdf/generate (Uses PDFKit for text-only PDF)
// ==========================================================
router.post('/generate', setRequestTimeout, async (req, res) => {
  const startTime = Date.now();
  const { url } = req.body;
  
  // URL Sanitization
  const sanitizationResult = sanitizer.sanitizeURL(url);
  
  if (!sanitizationResult.isValid) {
    logger.warn(`[PDF-Kit] PDF generation failed: ${sanitizationResult.error}. URL received: ${url}`);
    return res.status(400).json({ message: sanitizationResult.error });
  }
  
  const sanitizedUrl = sanitizationResult.sanitizedUrl;
  
  try {
    // Step 1: Fetch (with timeout)
    logger.info(`[PDF-Kit] Fetching article from: ${sanitizedUrl}`);
    const html = await fetchBlogContent(sanitizedUrl);
    
    // Step 2: Extract Text
    const paragraphs = extractMainContent(html);
    logger.info(`[PDF-Kit] Extracted ${paragraphs.length} paragraphs.`);
    
    // Step 3: Generate PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="article.pdf"');
    
    generatePDF(paragraphs, res);
    
    const duration = Date.now() - startTime;
    logger.info(`[PDF-Kit] PDF generated successfully in ${duration}ms`);
    
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`[PDF-Kit] Error in PDF generation process after ${duration}ms: ${error.message}`, error);
    
    if (!res.headersSent) {
      res.status(500).json({ message: 'Server error while processing PDF' });
    }
  }
});

// ==========================================================
// ROUTE 2: /api/pdf/convert (Uses Puppeteer for full-page PDF)
// ==========================================================
router.post('/convert', setRequestTimeout, async (req, res) => {
  const startTime = Date.now();
  const { url } = req.body;
  
  // URL Sanitization
  const sanitizationResult = sanitizer.sanitizeURL(url);
  
  if (!sanitizationResult.isValid) {
    logger.warn(`[Puppeteer] PDF conversion failed: ${sanitizationResult.error}. URL: ${url}`);
    return res.status(400).json({ message: sanitizationResult.error });
  }
  
  const sanitizedUrl = sanitizationResult.sanitizedUrl;
  
  try {
    logger.info(`[Puppeteer] Starting conversion for: ${sanitizedUrl}`);
    
    // Generate PDF using Puppeteer (with timeout)
    const outputPath = await blogToPDF(sanitizedUrl, 9000); // 9 second timeout (leave 1s buffer)
    
    const duration = Date.now() - startTime;
    logger.info(`[Puppeteer] PDF generated in ${duration}ms`);
    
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
    const duration = Date.now() - startTime;
    logger.error(`[Puppeteer] Error in /convert route after ${duration}ms: ${error.message}`, error);
    
    if (!res.headersSent) {
      if (error.message.includes('timeout') || error.message.includes('Navigation timeout')) {
        res.status(408).json({ 
          message: 'PDF generation timed out. The page took too long to load. Please try a simpler page.' 
        });
      } else {
        res.status(500).json({ message: 'Server error during PDF conversion' });
      }
    }
  }
});

module.exports = router;
