const express = require('express');
// const axios = require('axios'); // <-- 1. REMOVE this line
const router = express.Router();
const validator = require('validator');

// Import your new service
const { fetchBlogContent } = require('../services/blogFetcher'); // <-- 2. ADD this line

// Import your existing helpers
const { extractMainContent, generatePDF } = require('../utils/pdfProcessor');
const logger = require('../utils/logger');

/**
 * @route   POST /api/pdf/generate
 * ... (rest of comments) ...
 */
router.post('/generate', async (req, res) => {
  const { url } = req.body;

  // --- Validation (No change) ---
  if (!url || !validator.isURL(url, { protocols: ['http','https'], require_protocol: true })) {
    const errorMessage = 'Invalid URL provided. Please enter a valid URL (e.g., https://example.com).';
    logger.warn(`PDF generation failed: ${errorMessage}. URL received: ${url}`);
    return res.status(400).json({ message: errorMessage });
  }

  try {
    // --- STEP 1: Get content ---
    logger.info(`Fetching article from: ${url}`);
    
    // 3. REPLACE your old axios.get call with this one line:
    const html = await fetchBlogContent(url);
    // --------------------------------------------------------

    // --- STEP 2: Extract text (No change) ---
    const paragraphs = extractMainContent(html);
    logger.info(`Extracted ${paragraphs.length} paragraphs.`);

    // --- STEP 3: Generate PDF (No change) ---
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="article.pdf"');
    generatePDF(paragraphs, res); 

  } catch (error) {
    // This will now catch the final error from fetchBlogContent
    logger.error(`Error in PDF generation process: ${error.message}`, error);
    res.status(500).json({ message: 'Server error while processing PDF' });
  }
});

module.exports = router;