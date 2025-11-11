// This is another new file. It separates your logic from your routes. It uses the new httpClient to fetch the blog.
// This file is the "middle man"
const httpClient = require('../utils/httpClient'); // <-- Use our new client
const logger = require('../utils/logger');

/**
 * Fetches HTML content from a URL using retry logic.
 * @param {string} url The URL to fetch.
 * @returns {Promise<string>} The HTML content.
 */
async function fetchBlogContent(url) {
  try {
    // This line gives the order: "Go get the HTML!"
    const { data: html } = await httpClient.get(url, {
      // We keep the User-Agent header from your original pdfRoutes.js
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
      }
    });
    // This line gets the html content from the response and returns it
    return html;

  } catch (error) {
    // This message now only triggers after all retries have failed
    logger.error(`Failed to fetch content from ${url} after all retries.`, { message: error.message });
    
    // Re-throw a clean error for the route handler to catch
    throw new Error('Failed to fetch blog content after all retries.');
  }
}

module.exports = { fetchBlogContent };