// src/routes/pdfRoutes.js

const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const { blogToPDF } = require('../services/puppeteerConverter');
const { fetchBlogContent } = require('../services/blogFetcher');
const URLSanitizer = require('../utils/urlSanitizer');
const logger = require('../utils/logger');
const fs = require('fs');

const sanitizer = new URLSanitizer();

// Timeout utility function
function withTimeout(promise, timeoutMs, errorMessage) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    )
  ]);
}

/**
 * POST /api/pdf/generate
 * Fetches HTML content and generates PDF using PDFKit
 */
router.post('/generate', async (req, res) => {
  const startTime = Date.now();
  const { url } = req.body;

  // Validate URL using sanitizeURL for detailed error messages
  const validation = sanitizer.sanitizeURL(url);
  
  if (!validation.isValid) {
    logger.warn(`[PDF-Kit] PDF generation failed: ${validation.error}. URL received: ${url}`);
    return res.status(400).json({ message: validation.error });
  }

  // Use the sanitized URL
  const sanitizedUrl = validation.sanitizedUrl;

  try {
    logger.info(`[PDF-Kit] Fetching article from: ${sanitizedUrl}`);

    // Wrap the entire process in a 10-second timeout
    await withTimeout(
      (async () => {
        // Fetch HTML content with 9-second timeout (leave 1s for PDF generation)
        const html = await fetchBlogContent(sanitizedUrl, 9000);

        // Extract text content (simple extraction)
        const textContent = html
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        // Create PDF document
        const doc = new PDFDocument();
        const chunks = [];

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(chunks);
          const duration = Date.now() - startTime;
          
          logger.info(`[PDF-Kit] PDF generated successfully in ${duration}ms`);

          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', 'attachment; filename="blog.pdf"');
          res.send(pdfBuffer);
        });

        // Add content to PDF
        doc.fontSize(16).text('Blog Content', { underline: true });
        doc.moveDown();
        doc.fontSize(12).text(textContent || 'No content available', {
          align: 'left',
          width: 500
        });

        doc.end();
      })(),
      10000, // 10-second hard timeout
      'PDF generation took longer than 10 seconds'
    );

  } catch (error) {
    const duration = Date.now() - startTime;
    
    // Check if it's a timeout error (from either fetchBlogContent or the 10s wrapper)
    if (error.message.includes('took longer than 10 seconds') || 
        error.message.includes('timed out after') ||
        error.message.includes('timeout')) {
      logger.error(`[PDF-Kit] Request timeout after ${duration}ms for URL: ${sanitizedUrl}`);
      return res.status(408).json({
        message: 'PDF generation took longer than expected. Please try again.',
        duration: `${duration}ms`
      });
    }

    logger.error(`[PDF-Kit] Error in PDF generation process after ${duration}ms: ${error.message}`);
    return res.status(500).json({
      message: 'Server error while processing PDF',
      error: error.message
    });
  }
});

/**
 * POST /api/pdf/convert
 * Converts a URL to PDF using Puppeteer (full page rendering)
 */
router.post('/convert', async (req, res) => {
  const startTime = Date.now();
  const { url } = req.body;

  // Validate URL
  if (!url) {
    return res.status(400).json({ message: 'URL is required' });
  }

  // Validate and sanitize URL
  const validation = sanitizer.sanitizeURL(url);
  
  if (!validation.isValid) {
    logger.warn(`[Puppeteer] Invalid URL: ${validation.error}. URL received: ${url}`);
    return res.status(400).json({ message: validation.error });
  }

  const sanitizedUrl = validation.sanitizedUrl;
  let pdfPath = null;

  try {
    logger.info(`[Puppeteer] Processing request for: ${sanitizedUrl}`);

    // Wrap Puppeteer conversion in 10-second timeout
    pdfPath = await withTimeout(
      blogToPDF(sanitizedUrl, 9000), // 9 seconds for Puppeteer (leaves 1s buffer)
      10000, // 10-second hard timeout
      'PDF conversion took longer than 10 seconds'
    );

    const duration = Date.now() - startTime;
    logger.info(`[Puppeteer] Sending file to user: ${pdfPath}`);

    // Send the PDF file
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="blog.pdf"');
    
    const fileStream = fs.createReadStream(pdfPath);
    fileStream.pipe(res);

    // Clean up after sending
    fileStream.on('end', () => {
      if (fs.existsSync(pdfPath)) {
        fs.unlinkSync(pdfPath);
        logger.info(`[Puppeteer] Cleaned up temp file: ${pdfPath}`);
      }
    });

  } catch (error) {
    const duration = Date.now() - startTime;

    // Clean up temp file if it exists
    if (pdfPath && fs.existsSync(pdfPath)) {
      fs.unlinkSync(pdfPath);
      logger.info(`[Puppeteer] Cleaned up temp file after error: ${pdfPath}`);
    }

    // Check if it's a timeout error
    if (error.message.includes('took longer than 10 seconds') || 
        error.message.includes('timeout exceeded') ||
        error.message.includes('Navigation timeout')) {
      logger.error(`[Puppeteer] Request timeout after ${duration}ms for URL: ${sanitizedUrl}`);
      return res.status(408).json({
        message: 'PDF conversion took longer than expected. Please try again.',
        duration: `${duration}ms`
      });
    }

    logger.error(`[Puppeteer] Error in /convert route after ${duration}ms: ${error.message}`);
    return res.status(500).json({
      message: 'Server error during PDF conversion',
      error: error.message
    });
  }
});

module.exports = router;
