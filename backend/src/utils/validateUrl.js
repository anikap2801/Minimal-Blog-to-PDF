// utils/validateUrl.js

const URLSanitizer = require("./urlSanitizer");
const logger = require("./logger");

const sanitizer = new URLSanitizer();

/**
 * Validates incoming URL for PDF routes & parser routes.
 * Returns:
 *  { valid: true, url: 'https://...' }
 *  { valid: false, error: '...' }
 */
function validateUrl(inputUrl) {
  try {
    if (!inputUrl || typeof inputUrl !== "string") {
      return { valid: false, error: "URL cannot be empty" };
    }

    const result = sanitizer.sanitizeURL(inputUrl);

    if (!result.isValid) {
      logger.warn("URL validation failed", { error: result.error });
      return { valid: false, error: result.error };
    }

    return {
      valid: true,
      url: result.sanitizedUrl,
    };
  } catch (err) {
    logger.error("URL validation error", { error: err.message });
    return {
      valid: false,
      error: "Invalid URL format",
    };
  }
}

module.exports = validateUrl;
