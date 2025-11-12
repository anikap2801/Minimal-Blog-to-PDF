// src/services/blogParser.js
const logger = require('../utils/logger');

class BlogParser {
  constructor() {
    this.parsingRules = {
      title: /<h1>(.*?)<\/h1>/is,
      author: /<span class=['"]author['"]>(.*?)<\/span>/is,
      date: /<span class=['"]date['"]>(.*?)<\/span>/is,
      content: /<div class=['"]content['"]>([\s\S]*?)<\/div>/is
    };
    this.conversionLogs = [];
  }

  updateParsingRules(newRules) {
    Object.assign(this.parsingRules, newRules);
    logger.info('[Parser] Parsing rules updated', newRules);
  }

  parseBlog(html) {
    const parsedData = {};
    try {
      for (const [field, pattern] of Object.entries(this.parsingRules)) {
        const match = html.match(pattern);
        parsedData[field] = match ? match[1].trim() : 'N/A';
      }
      this.logConversion('INFO', `Parsed blog: ${parsedData.title || 'Unknown'}`);
      return parsedData;
    } catch (error) {
      this.logConversion('ERROR', `Parsing failed: ${error.message}`);
      return null;
    }
  }

  logConversion(level, message, details = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      details
    };
    this.conversionLogs.push(logEntry);
    logger.log({ level: level.toLowerCase(), message });
  }

  getSummary() {
    return this.conversionLogs;
  }
}

module.exports = new BlogParser();
