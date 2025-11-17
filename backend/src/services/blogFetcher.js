// backend/src/services/blogFetcher.js

const axios = require("axios");
const logger = require("../utils/logger");

// Allow tests to inject their own fetch function
// If global.fetch exists → use that instead of axios
async function httpGet(url) {
  if (typeof global.fetch === "function") {
    const response = await global.fetch(url);
    const text = await response.text();
    return { status: response.status || 200, data: text };
  }

  // Normal behavior in real application
  return await axios.get(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      Accept: "text/html",
      "Accept-Language": "en-US,en;q=0.9",
    },
    maxRedirects: 5,
    decompress: true,
    validateStatus: () => true,
  });
}

exports.fetchBlogContent = async function (url) {
  try {
    logger.info(`[Fetch] Trying: ${url}`);
    const res = await httpGet(url);

    if (!res.data || res.status >= 400) {
      throw new Error(`Bad response ${res.status}`);
    }

    return res.data;
  } catch (err1) {
    logger.warn(`[Fetch] First attempt failed: ${err1.message}`);
    logger.info(`[Fetch] Retrying: ${url}`);

    try {
      const res = await httpGet(url);
      return res.data;
    } catch (err2) {
      logger.error(`[Fetch] Second attempt failed: ${err2.message}`);
      throw new Error("Failed to fetch blog content after all retries");
    }
  }
};
