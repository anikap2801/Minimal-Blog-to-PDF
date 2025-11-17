const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const logger = require("../utils/logger");

exports.blogToPDF = async (url, timeout = 30000) => {
  logger.info(`[Puppeteer] Starting conversion: ${url}`);

  const outputDir = path.resolve(__dirname, "..", "tmp");
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const pdfPath = path.join(outputDir, `blog_${Date.now()}.pdf`);

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
      ],
    });

    const page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
    );

    await page.goto(url, {
      waitUntil: ["domcontentloaded", "networkidle0"],
      timeout,
    });

    // Scroll to load lazy content
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let total = 0;
        const distance = 350;
        const timer = setInterval(() => {
          window.scrollBy(0, distance);
          total += distance;

          if (total >= document.body.scrollHeight) {
            clearInterval(timer);
            resolve();
          }
        }, 180);
      });
    });

    // Wait for article content
    await page.waitForSelector("article, main p, h1", { timeout: 20000 });

    logger.info("[Puppeteer] Generating PDF…");
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    fs.writeFileSync(pdfPath, pdfBuffer);
    logger.info(`[Puppeteer] PDF saved OK: ${pdfPath}`);
    return pdfPath;
  } catch (error) {
    logger.error(`[Puppeteer] Error: ${error.message}`);
    throw new Error("Failed to generate PDF using Puppeteer ❌");
  } finally {
    try {
      if (browser && typeof browser.close === "function") {
        const maybePromise = browser.close();
        // Handle both sync and async close()
        if (maybePromise && typeof maybePromise.then === "function") {
          await maybePromise;
        }
      }
    } catch (closeError) {
      logger.warn(
        `[Puppeteer] Failed to close browser cleanly: ${closeError.message}`
      );
    }
  }
};
