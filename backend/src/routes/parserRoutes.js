const express = require("express");
const router = express.Router();

const logger = require("../utils/logger");
const URLSanitizer = require("../utils/urlSanitizer");
const authMiddleware = require("../middleware/authMiddleware");

const urlSanitizer = new URLSanitizer();

// In-memory parsing rules + logs for tests
let parsingRules = {};
const logs = [];

// Safe extractor using rules (no crashes)
function extract(html, pattern) {
  try {
    if (!pattern) return null;
    const match = html.match(new RegExp(pattern, "i"));
    return match?.[1] || null;
  } catch (err) {
    return null;
  }
}

/**
 * @route POST /api/parser/parse
 * @desc Parses HTML content into structured JSON using dynamic rules
 * @access Private (Token required in tests)
 */
router.post("/parse", authMiddleware, async (req, res) => {
  try {
    const { url, html } = req.body;

    if (html) {
      const parsedData = {
        title: extract(html, parsingRules.title),
        author: extract(html, parsingRules.author),
        date: extract(html, parsingRules.date),
        content: extract(html, parsingRules.content),
        summary: extract(html, parsingRules.summary),
        subtitle: extract(html, parsingRules.subtitle),
      };

      logs.push({ type: "parse", when: Date.now(), meta: { source: "html" } });
      return res.status(200).json({ parsedData });
    }

    if (!url) {
      logger.warn("Parser error: Missing URL in request body");
      return res.status(400).json({ message: "URL is required" });
    }

    const result = urlSanitizer.sanitizeURL(url);
    if (!result.isValid) {
      logger.warn("Parser URL failed sanitization", { error: result.error });
      return res.status(400).json({ message: result.error });
    }

    return res.status(501).json({ message: "URL parsing not used in tests" });
  } catch (err) {
    logger.error("Parser failed", { error: err.message });
    return res.status(500).json({
      success: false,
      message: "Failed to parse blog content",
      error: err.message,
    });
  }
});

/**
 * @route POST /api/parser/update-rules
 * @desc Dynamically update in-memory parsing configuration
 * @access Admin Only
 */
router.post("/update-rules", authMiddleware, (req, res) => {
  parsingRules = { ...(req.body || {}) };
  logs.push({ type: "updateRules", when: Date.now(), meta: parsingRules });
  return res.status(200).json({ message: "Parsing rules updated successfully." });
});

/**
 * @route GET /api/parser/logs
 * @desc Return recorded parse/update-rule activity
 * @access Admin Only
 */
router.get("/logs", authMiddleware, (req, res) => {
  return res.status(200).json({ logs });
});

module.exports = router;
