// utils/pdfProcessor.js

const { JSDOM } = require("jsdom");
const PDFDocument = require("pdfkit");
const ContentSanitizer = require("./contentSanitizer");
const logger = require("./logger");

const sanitizer = new ContentSanitizer();

/**
 * Extracts the main readable content from a blog HTML string.
 * SECURITY: Removes all JavaScript, iframes, and dangerous content
 */
function extractMainContent(html) {
  if (!html || typeof html !== "string") {
    throw new Error("Invalid HTML input");
  }

  // SECURITY: Sanitize HTML first to remove dangerous content
  const sanitizedHtml = sanitizer.sanitize(html);

  const dom = new JSDOM(sanitizedHtml);
  const document = dom.window.document;

  // Remove noise elements
  const unwantedSelectors = [
    "script",
    "style",
    "nav",
    "aside",
    "footer",
    "header",
    "iframe",
    ".advertisement",
    ".ads",
    ".sponsored",
    ".promo",
  ];

  unwantedSelectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => el.remove());
  });

  // Detect main container
  const mainContent =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.body;

  // Extract meaningful text
  const paragraphs = Array.from(mainContent.querySelectorAll("p"))
    .map((p) => p.textContent.trim())
    .filter(Boolean);

  logger.info(`[PDF-Kit] Extracted ${paragraphs.length} paragraphs.`);

  return paragraphs;
}

/**
 * Extracts content with sanitization statistics
 */
function extractMainContentWithStats(html) {
  if (!html || typeof html !== "string") {
    throw new Error("Invalid HTML input");
  }

  const { sanitizedHtml, removed } = sanitizer.sanitizeWithStats(html);

  const dom = new JSDOM(sanitizedHtml);
  const document = dom.window.document;

  const unwantedSelectors = [
    "style",
    "nav",
    "aside",
    "footer",
    "header",
    ".advertisement",
    ".ads",
    ".sponsored",
    ".promo",
  ];

  unwantedSelectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => el.remove());
  });

  const mainContent =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.body;

  const paragraphs = Array.from(mainContent.querySelectorAll("p"))
    .map((p) => p.textContent.trim())
    .filter(Boolean);

  logger.info(
    `[PDF-Kit] Extracted ${paragraphs.length} paragraphs. Removed: ${removed.scripts} scripts, ${removed.iframes} iframes, ${removed.eventHandlers} events, ${removed.otherDangerous} dangerous elements.`
  );

  return {
    paragraphs,
    removed,
  };
}

/**
 * Generates a PDF and pipes it to an Express response stream.
 */
function generatePDF(bodyContent, responseStream) {
  try {
    const doc = new PDFDocument({ size: "A4", margin: 72 });

    // pipe PDF to user response
    doc.pipe(responseStream);

    // Header
    doc.font("Helvetica-Bold").fontSize(16).text("Document Title", {
      align: "center",
    });

    doc.moveDown();
    doc.font("Helvetica").fontSize(12);

    if (typeof bodyContent === "string") {
      bodyContent = bodyContent.split("\n");
    }

    bodyContent.forEach((line) => {
      doc.text(line, { align: "justify" });
      doc.moveDown(0.5);
    });

    // footer
    doc
      .font("Helvetica-Oblique")
      .fontSize(10)
      .text("Page 1", { align: "center" });

    doc.end();
    logger.info("[PDF] PDF generation complete and sent to user.");
  } catch (err) {
    logger.error(`[PDF] Error generating PDF: ${err.message}`);
    responseStream.status(500).send("Error generating PDF");
  }
}

module.exports = {
  extractMainContent,
  extractMainContentWithStats,
  generatePDF,
};
