// services/blogFetcher.js

const httpClient = require('../utils/httpClient');
const logger = require('../utils/logger');
const URLSanitizer = require('../utils/urlSanitizer');

const sanitizer = new URLSanitizer();

/**
 * Fetches HTML content from a URL using retry logic.
 * Upgrades all HTTP URLs found in the content to HTTPS for security.
 * @param {string} url The URL to fetch (should already be sanitized).
 * @param {number} timeout Timeout in milliseconds (default: 8000ms)
 * @returns {Promise<string>} The HTML content with upgraded URLs.
 */
async function fetchBlogContent(url, timeout = 8000) {
  try {
    // Fetch the HTML content with timeout
    const { data: html } = await httpClient.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
      },
      timeout: timeout // Add timeout
    });
    
    // Upgrade any HTTP URLs in the content to HTTPS
    const upgradedHtml = sanitizer.upgradeContentToHttps(html);
    
    logger.info(`Successfully fetched and upgraded content from ${url}`);
    
    return upgradedHtml;
    
  } catch (error) {
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      logger.error(`Fetch timeout for ${url} after ${timeout}ms`);
      throw new Error(`Request timed out after ${timeout}ms. The server took too long to respond.`);
    }
    
    logger.error(`Failed to fetch content from ${url} after all retries.`, { message: error.message });
    throw new Error('Failed to fetch blog content after all retries.');
  }
}

module.exports = { fetchBlogContent };
