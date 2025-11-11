// src/routes/pdfRoutes.js

const express = require('express');
const router = express.Router();
const validator = require('validator');
const fs = require('fs');
const path = require('path');

// --- Services ---
const { fetchBlogContent } = require('../services/blogFetcher');
const { extractMainContent, generatePDF } = require('../utils/pdfProcessor');
const logger = require('../utils/logger');
const { blogToPDF } = require('../services/puppeteerConverter');

// ==========================================================
// ROUTE 1: /api/pdf/generate (Uses PDFKit for text-only PDF)
// ==========================================================
router.post('/generate', async (req, res) => {
  const { url } = req.body;

  // Validation
  if (!url || !validator.isURL(url, { protocols: ['http', 'https'], require_protocol: true })) {
    const errorMessage = 'Invalid URL provided. Please enter a valid URL (e.g., https://example.com).';
    logger.warn(`[PDF-Kit] PDF generation failed: ${errorMessage}. URL received: ${url}`);
    return res.status(400).json({ message: errorMessage });
  }

  try {
    // Step 1: Fetch
    logger.info(`[PDF-Kit] Fetching article from: ${url}`);
    const html = await fetchBlogContent(url);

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

  // 1. Validation
  if (!url || !validator.isURL(url, { protocols: ['http', 'https'], require_protocol: true })) {
    logger.warn(`[Puppeteer] PDF conversion failed: Invalid URL. URL: ${url}`);
    return res.status(400).json({ message: 'Invalid URL provided. Please enter a valid URL (e.g., https://example.com).' });
  }

  try {
    logger.info(`[Puppeteer] Starting conversion for: ${url}`);

    // 2. Generate PDF using Puppeteer
    const outputPath = await blogToPDF(url);

    // 3. Send the file to the user
    logger.info(`[Puppeteer] Sending file to user: ${outputPath}`);
    res.download(outputPath, 'blog.pdf', (err) => {
      if (err) {
        logger.error(`[Puppeteer] Error sending file to user:`, err);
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
