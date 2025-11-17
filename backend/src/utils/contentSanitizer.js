// utils/contentSanitizer.js

const { JSDOM } = require("jsdom");
const logger = require("./logger");

class ContentSanitizer {
  /**
   * Removes scripts, iframes, event handlers and dangerous tags
   * from HTML content. Returns clean HTML string.
   */
  sanitize(html) {
    try {
      if (!html) return "";
      const dom = new JSDOM(html);
      const document = dom.window.document;

      // Remove scripts
      document.querySelectorAll("script").forEach((e) => e.remove());

      // Remove iframes
      document.querySelectorAll("iframe").forEach((e) => e.remove());

      // Remove event handlers (onclick, onload, etc.)
      const walker = document.createTreeWalker(
        document.body,
        dom.window.NodeFilter.SHOW_ELEMENT,
        null,
        false
      );

      while (walker.nextNode()) {
        const node = walker.currentNode;
        for (const attr of [...node.attributes]) {
          if (attr.name.startsWith("on")) {
            node.removeAttribute(attr.name);
          }
        }
      }

      // Remove javascript: href links
      document.querySelectorAll("a").forEach((el) => {
        if (el.href && el.href.startsWith("javascript:")) {
          el.removeAttribute("href");
        }
      });

      // Remove object & embed tags
      document.querySelectorAll("object, embed").forEach((e) => e.remove());

      // Remove data: protocol from images
      document.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src");
        if (src && src.startsWith("data:")) {
          img.removeAttribute("src");
        }
      });

      return document.documentElement.outerHTML;
    } catch (err) {
      logger.error(`[Sanitizer] Error: ${err.message}`);
      return html; // fallback
    }
  }

  /**
   * Same as sanitize(), but returns stats on removed elements.
   */
  sanitizeWithStats(html) {
    const stats = {
      scripts: 0,
      iframes: 0,
      eventHandlers: 0,
      otherDangerous: 0,
    };

    try {
      if (!html) return { sanitizedHtml: "", removed: stats };
      const dom = new JSDOM(html);
      const document = dom.window.document;

      // Scripts
      const scripts = document.querySelectorAll("script");
      stats.scripts = scripts.length;
      scripts.forEach((e) => e.remove());

      // Iframes
      const iframes = document.querySelectorAll("iframe");
      stats.iframes = iframes.length;
      iframes.forEach((e) => e.remove());

      // object & embed
      const others = document.querySelectorAll("object, embed");
      stats.otherDangerous += others.length;
      others.forEach((e) => e.remove());

      // Event handlers
      const walker = document.createTreeWalker(
        document.body,
        dom.window.NodeFilter.SHOW_ELEMENT,
        null,
        false
      );

      while (walker.nextNode()) {
        const node = walker.currentNode;
        for (const attr of [...node.attributes]) {
          if (attr.name.startsWith("on")) {
            stats.eventHandlers++;
            node.removeAttribute(attr.name);
          }
        }
      }

      // data: images
      document.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src");
        if (src && src.startsWith("data:")) {
          stats.otherDangerous++;
          img.removeAttribute("src");
        }
      });

      return {
        sanitizedHtml: document.documentElement.outerHTML,
        removed: stats,
      };
    } catch (err) {
      logger.error(`[Sanitizer] Error: ${err.message}`);
      return { sanitizedHtml: html, removed: stats };
    }
  }
}

module.exports = ContentSanitizer;
