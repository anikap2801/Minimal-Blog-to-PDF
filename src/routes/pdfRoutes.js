const express = require('express');
const axios = require('axios');
const router = express.Router();
const validator = require('validator'); // <-- 1. IMPORT VALIDATOR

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

  // --- SUBTASK 1 & 2: URL Validation & Standardized Error ---
  // Check if URL exists and is a valid URL format (requires http/https).
  if (!url || !validator.isURL(url, { protocols: ['http','https'], require_protocol: true })) {
    
    // Define the standardized error message
    const errorMessage = "Invalid URL provided. Please enter a valid URL (e.g., https://example.com).";
    
    // Log the warning
    logger.warn(`PDF generation failed: ${errorMessage}. URL received: ${url}`);
    
    // Return the standardized error for the frontend team (for Subtask 3)
    return res.status(400).json({ message: errorMessage });
  }
  // --------------------------------------------------------

  // --- Your existing code continues below ---

  try {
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
    // Use a generic message for the user, but log the specific error
    res.status(500).json({ message: 'Server error while processing PDF' });
  }
});

module.exports = router;