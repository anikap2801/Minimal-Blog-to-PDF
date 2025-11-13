// This is another new file. It separates your logic from your routes. It uses the new httpClient to fetch the blog.
// This file is the "middle man"
// services/blogFetcher.js

const httpClient = require('../utils/httpClient');
const logger = require('../utils/logger');
const URLSanitizer = require('../utils/urlSanitizer');

const sanitizer = new URLSanitizer();

/**
 * Fetches HTML content from a URL using retry logic.
 * Upgrades all HTTP URLs found in the content to HTTPS for security.
 * @param {string} url The URL to fetch (should already be sanitized).
 * @returns {Promise<string>} The HTML content with upgraded URLs.
 */
async function fetchBlogContent(url) {
  try {
    // Fetch the HTML content
    const { data: html } = await httpClient.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
      }
    });
    
    // Upgrade any HTTP URLs in the content to HTTPS
    // This ensures images, stylesheets, and other resources load securely
    const upgradedHtml = sanitizer.upgradeContentToHttps(html);
    
    logger.info(`Successfully fetched and upgraded content from ${url}`);
    
    return upgradedHtml;
    
  } catch (error) {
    logger.error(`Failed to fetch content from ${url} after all retries.`, { message: error.message });
    throw new Error('Failed to fetch blog content after all retries.');
  }
}

module.exports = { fetchBlogContent };
