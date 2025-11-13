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
// ROUTE 1: /api/pdf/generate (Uses PDFKit for text-only PDF)
// ==========================================================
router.post('/generate', async (req, res) => {
  const { url } = req.body;
  
  // URL Sanitization (replaces validator)
  const sanitizationResult = sanitizer.sanitizeURL(url);
  
  if (!sanitizationResult.isValid) {
    logger.warn(`[PDF-Kit] PDF generation failed: ${sanitizationResult.error}. URL received: ${url}`);
    return res.status(400).json({ message: sanitizationResult.error });
  }
  
  // Use the sanitized URL
  const sanitizedUrl = sanitizationResult.sanitizedUrl;
  
  try {
    // Step 1: Fetch
    logger.info(`[PDF-Kit] Fetching article from: ${sanitizedUrl}`);
    const html = await fetchBlogContent(sanitizedUrl);
    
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
});

// ==========================================================
// ROUTE 2: /api/pdf/convert (Uses Puppeteer for full-page PDF)
// ==========================================================
router.post('/convert', async (req, res) => {
  const { url } = req.body;
  
  // URL Sanitization (replaces validator)
  const sanitizationResult = sanitizer.sanitizeURL(url);
  
  if (!sanitizationResult.isValid) {
    logger.warn(`[Puppeteer] PDF conversion failed: ${sanitizationResult.error}. URL: ${url}`);
    return res.status(400).json({ message: sanitizationResult.error });
  }
  
  // Use the sanitized URL
  const sanitizedUrl = sanitizationResult.sanitizedUrl;
  
  try {
    logger.info(`[Puppeteer] Starting conversion for: ${sanitizedUrl}`);
    
    // 2. Generate PDF using Puppeteer
    const outputPath = await blogToPDF(sanitizedUrl);
    
    // 3. Send the file to the user
    logger.info(`[Puppeteer] Sending file to user: ${outputPath}`);
    res.download(outputPath, 'blog.pdf', (err) => {
      if (err) {
        logger.error('[Puppeteer] Error sending file to user:', err);
      }
      
      // 4. Delete temporary file
      fs.unlink(outputPath, (unlinkErr) => {
        if (unlinkErr) {
          logger.error(`[Puppeteer] Error deleting temp file: ${outputPath}`, unlinkErr);
        } else {
          logger.info(`[Puppeteer] Cleaned up temp file: ${outputPath}`);
        }
      });
    });
    
  } catch (error) {
    logger.error(`[Puppeteer] Error in /convert route: ${error.message}`, error);
    res.status(500).json({ message: 'Server error during PDF conversion' });
  }
});

module.exports = router;
