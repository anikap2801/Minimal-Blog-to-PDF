const { JSDOM } = require("jsdom");
const PDFDocument = require("pdfkit");

/**
 * Extracts the main readable content from a blog HTML string.
 */
function extractMainContent(html) {
  if (!html || typeof html !== "string") {
    throw new Error("Invalid HTML input");
  }

  const dom = new JSDOM(html);
  const document = dom.window.document;

  // Remove common noise elements
  const unwantedSelectors = [
    "script",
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
  unwantedSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => el.remove());
  });

  // Find main readable container
  const mainContent =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.body;

  // Extract and clean paragraphs
  const paragraphs = Array.from(mainContent.querySelectorAll("p"))
    .map(p => p.textContent.trim())
    .filter(Boolean);

  return paragraphs;
}

/**
 * Generates a PDF and pipes it to an Express response stream.
 */
function generatePDF(bodyContent, responseStream) {
  try {
    const doc = new PDFDocument({ size: "A4", margin: 72 });

    // Pipe the PDF directly to the user's response
    doc.pipe(responseStream);

    // Header
    doc.font("Helvetica-Bold").fontSize(16).text("Document Title", { align: "center" });

    // Body
    doc.moveDown();
    doc.font("Helvetica").fontSize(12);

    if (typeof bodyContent === "string") {
      bodyContent = bodyContent.split("\n");
    }

    bodyContent.forEach(line => {
      doc.text(line, { align: "justify" });
      doc.moveDown(0.5);
    });

    // Footer
    doc.font("Helvetica-Oblique").fontSize(10).text("Page 1", { align: "center" });

    doc.end();

    console.log("✅ PDF generation complete and sent to user.");

  } catch (err) {
    console.error("Error generating PDF:", err);
    responseStream.status(500).send("Error generating PDF");
  }
}

// Export both functions as a single module
module.exports = {
  extractMainContent,
  generatePDF,
};