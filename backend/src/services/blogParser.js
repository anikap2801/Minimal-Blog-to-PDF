// backend/src/services/blogParser.js

const { load } = require("cheerio");
const logger = require("../utils/logger");
const { fetchBlogContent } = require("./blogFetcher");

exports.parse = async (url) => {
  try {
    logger.info(`[Fast Mode] Parsing: ${url}`);

    const html = await fetchBlogContent(url);

    const $ = load(html);

    // Try common blog content containers
    const articleSelectors = [
      "article",
      ".post-content",
      ".entry-content",
      "main",
      "section",
    ];

    let contentRoot = null;
    for (const selector of articleSelectors) {
      const el = $(selector);
      if (el.length) {
        contentRoot = el;
        break;
      }
    }
    if (!contentRoot) contentRoot = $("body");

    // Extract title
    const title =
      $("h1").first().text().trim() ||
      $("title").text().trim() ||
      "Untitled Blog";

    // Extract meaningful text
    const paragraphs = contentRoot
      .find("p")
      .map((_, el) => $(el).text().trim())
      .get()
      .filter((p) => p.length > 20);

    logger.info(
      `[Fast Mode] Extracted ${paragraphs.length} paragraphs`
    );

    // Fallback check (NOT strict)
    if (paragraphs.length < 3) {
      logger.warn(`[Fast Mode] Not enough content → fallback to Full Render`);
      return null;
    }

    return {
      title,
      paragraphs,
    };
  } catch (err) {
    logger.error(`[Fast Parser Error] ${err.message}`);
    return null;
  }
};
