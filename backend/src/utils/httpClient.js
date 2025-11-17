// utils/httpClient.js

const axios = require("axios");
const axiosRetry = require("axios-retry").default;
const logger = require("./logger");
const dotenv = require("dotenv");

dotenv.config();

// Retry settings from .env (optional)
const retryCount = parseInt(process.env.RETRY_COUNT, 10) || 3;
const retryBackoffMs = parseInt(process.env.RETRY_BACKOFF_MS, 10) || 1000;

// Create axios instance that mimics a real browser
const httpClient = axios.create({
  timeout: 15000,
  maxContentLength: Infinity,
  maxBodyLength: Infinity,
  responseType: "text",
  decompress: false, // Disable compression header checks

  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept":
      "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Cache-Control": "no-cache",
    "Pragma": "no-cache",
    "Referer": "https://www.google.com/",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
  },
});

// Retry logic
axiosRetry(httpClient, {
  retries: retryCount,
  retryDelay: (retryAttempt) => {
    const delay = Math.pow(2, retryAttempt - 1) * retryBackoffMs;
    logger.warn(`[HTTP-Retry] Attempt ${retryAttempt}, retrying in ${delay}ms`);
    return delay;
  },
  retryCondition: (error) =>
    axiosRetry.isNetworkOrIdempotentRequestError(error) ||
    (error.response && error.response.status >= 500),
});

// Export client
module.exports = httpClient;
