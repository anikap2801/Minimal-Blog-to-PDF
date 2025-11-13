class URLSanitizer {
  constructor() {
    // Only allow HTTPS protocol for secure communications
    this.allowedProtocols = new Set(['https:']);
  }

  /**
   * Simple validation method that returns true/false (for compatibility)
   * @param {string} url - URL to validate
   * @returns {boolean}
   */
  isValidUrl(url) {
    const result = this.sanitizeURL(url);
    return result.isValid;
  }

  sanitizeURL(url) {
    try {
      // Check if URL is provided and is a string
      if (!url || typeof url !== 'string') {
        return {
          isValid: false,
          sanitizedUrl: null,
          error: 'URL cannot be empty'
        };
      }

      // Trim the URL
      const trimmedUrl = url.trim();
      
      // Check if URL is empty after trimming
      if (trimmedUrl.length === 0) {
        return {
          isValid: false,
          sanitizedUrl: null,
          error: 'URL cannot be empty'
        };
      }

      // Parse the URL
      const parsedUrl = new URL(trimmedUrl);

      // Check protocol - ONLY HTTPS allowed
      if (!this.allowedProtocols.has(parsedUrl.protocol)) {
        return {
          isValid: false,
          sanitizedUrl: null,
          error: `Only HTTPS protocol is allowed for secure communications. Found: ${parsedUrl.protocol}`
        };
      }

      // Additional security checks
      if (this.isSuspiciousURL(parsedUrl)) {
        return {
          isValid: false,
          sanitizedUrl: null,
          error: 'URL appears to be suspicious or malicious'
        };
      }

      // Optional: Force HTTPS if HTTP was provided (upgrade to secure)
      let finalUrl = parsedUrl.href;
      if (parsedUrl.protocol === 'http:') {
        finalUrl = this.upgradeToHttps(parsedUrl);
      }

      return {
        isValid: true,
        sanitizedUrl: finalUrl,
        error: null
      };

    } catch (error) {
      return {
        isValid: false,
        sanitizedUrl: null,
        error: `Invalid URL format: ${error.message}`
      };
    }
  }

  /**
   * Upgrade HTTP URL to HTTPS
   * @param {URL} parsedUrl - The parsed URL object
   * @returns {string} - HTTPS URL
   */
  upgradeToHttps(parsedUrl) {
    return `https://${parsedUrl.host}${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
  }

  /**
   * Check for suspicious URL patterns
   * @param {URL} parsedUrl - The parsed URL object
   * @returns {boolean}
   */
  isSuspiciousURL(parsedUrl) {
    const suspiciousPatterns = [
      // IP addresses (you might want to allow these in some cases)
      /^\d+\.\d+\.\d+\.\d+$/,
      // Localhost and local network addresses
      /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/,
      // File protocol attempts
      /file:/,
      // JavaScript protocol attempts
      /javascript:/,
      // Data URI attempts
      /data:/,
      // FTP attempts
      /ftp:/
    ];

    const hostname = parsedUrl.hostname.toLowerCase();
    
    return suspiciousPatterns.some(pattern => 
      pattern.test(hostname) || pattern.test(parsedUrl.href.toLowerCase())
    );
  }

  /**
   * Sanitize multiple URLs at once
   * @param {string[]} urls - Array of URLs to sanitize
   * @returns {Object[]} - Array of sanitization results
   */
  sanitizeMultipleURLs(urls) {
    if (!Array.isArray(urls)) {
      throw new Error('Input must be an array of URLs');
    }

    return urls.map(url => this.sanitizeURL(url));
  }

  /**
   * Filter only valid URLs from an array
   * @param {string[]} urls - Array of URLs to filter
   * @returns {string[]} - Array of valid, sanitized URLs
   */
  getValidURLs(urls) {
    const results = this.sanitizeMultipleURLs(urls);
    return results
      .filter(result => result.isValid)
      .map(result => result.sanitizedUrl);
  }

  /**
   * Upgrade HTTP URLs to HTTPS in content (for blog processing)
   * @param {string} content - The content containing URLs
   * @returns {string} - Content with HTTP URLs upgraded to HTTPS
   */
  upgradeContentToHttps(content) {
    if (typeof content !== 'string') {
      return content;
    }

    // Regex to find HTTP URLs
    const httpUrlRegex = /http:\/\/([^\s<>"{}|\\^`[\]]+)/gi;
    
    return content.replace(httpUrlRegex, (match) => {
      try {
        const url = new URL(match);
        return this.upgradeToHttps(url);
      } catch (error) {
        // If URL parsing fails, return original
        return match;
      }
    });
  }
}

module.exports = URLSanitizer;
