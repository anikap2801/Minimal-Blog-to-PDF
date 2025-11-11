// This is the core of your new feature. It's a new file that creates a special axios client with retry logic built-in. It integrates with your existing logger.
const axios = require('axios');
const axiosRetry = require('axios-retry').default; // Use .default for CommonJS
const logger = require('./logger'); // <-- Integrates with your logger!
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

// (Subtask 3) Get retry config from environment variables
const retryCount = parseInt(process.env.RETRY_COUNT, 10) || 3;
const retryBackoffMs = parseInt(process.env.RETRY_BACKOFF_MS, 10) || 1000;

const httpClient = axios.create({
  // Set a global timeout
  timeout: 10000, 
});

// (Subtask 2) Implement retry mechanism
axiosRetry(httpClient, {
  retries: retryCount,
  
  // Implements exponential backoff
  retryDelay: (retryAttempt) => {
    const delay = Math.pow(2, retryAttempt - 1) * retryBackoffMs;
    // Use your logger to log the retry attempt
    logger.warn(`Retry attempt ${retryAttempt} for request... waiting ${delay}ms`);
    return delay;
  },

  // (Subtask 1) Identify retryable error scenarios
  retryCondition: (error) => {
    // Retries on 5xx server errors or network errors
    return axiosRetry.isNetworkOrIdempotentRequestError(error) ||
           (error.response && error.response.status >= 500);
  },
});

module.exports = httpClient;