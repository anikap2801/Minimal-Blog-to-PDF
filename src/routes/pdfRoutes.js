const express = require('express');
const axios = require('axios');
const router = express.Router();

// Import your two functions from your new file
const { extractMainContent, generatePDF } = require('../utils/pdfProcessor');
const logger = require('../utils/logger'); // Use your friend's logger

/**
 * @route   POST /api/pdf/generate
 * @desc    Generates a PDF from a blog post URL
 * @access  Public
 * Body: { "url": "http://example.com/blog-post" }
 */
router.post('/generate', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    logger.warn('PDF generation failed: No URL provided');
    return res.status(400).json({ message: 'URL is required' });
  }

  try {
    // --- STEP 1: Get content (Your missing piece) ---
    // --- STEP 1: Get content (Your missing piece) ---
logger.info(`Fetching article from: ${url}`);
const { data: html } = await axios.get(url, {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
  }
});

    // --- STEP 2: Extract text (Your User Story 2) ---
    const paragraphs = extractMainContent(html);
    logger.info(`Extracted ${paragraphs.length} paragraphs.`);

    // --- STEP 3: Generate PDF (Your User Story 1) ---
    // Set headers so the browser knows this is a PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="article.pdf"');

    // This sends the PDF directly to the user
    generatePDF(paragraphs, res); 

  } catch (error) {
    logger.error(`Error in PDF generation process: ${error.message}`, error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;