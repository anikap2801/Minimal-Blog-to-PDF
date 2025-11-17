const URLSanitizer = require('../backend/src/utils/urlSanitizer');

describe('URLSanitizer - HTTPS Only Tests', () => {
  let sanitizer;

  beforeEach(() => {
    sanitizer = new URLSanitizer();
  });

  describe('Valid HTTPS URLs', () => {
    test('should accept valid HTTPS URL', () => {
      const result = sanitizer.sanitizeURL('https://example.com');
      expect(result.isValid).toBe(true);
      expect(result.sanitizedUrl).toBe('https://example.com/');
    });

    test('should accept HTTPS URL with path', () => {
      const result = sanitizer.sanitizeURL('https://example.com/blog');
      expect(result.isValid).toBe(true);
    });

    test('should accept HTTPS URL with query parameters', () => {
      const result = sanitizer.sanitizeURL('https://example.com/blog?page=1');
      expect(result.isValid).toBe(true);
    });

    test('should trim whitespace and accept HTTPS URL', () => {
      const result = sanitizer.sanitizeURL('  https://example.com  ');
      expect(result.isValid).toBe(true);
    });
  });

  describe('Invalid HTTP URLs (should be blocked)', () => {
    test('should reject HTTP URL', () => {
      const result = sanitizer.sanitizeURL('http://example.com');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Only HTTPS protocol is allowed');
    });

    test('should reject HTTP URL with path', () => {
      const result = sanitizer.sanitizeURL('http://example.com/blog');
      expect(result.isValid).toBe(false);
    });
  });

  describe('Invalid Protocols', () => {
    test('should reject FTP protocol', () => {
      const result = sanitizer.sanitizeURL('ftp://example.com');
      expect(result.isValid).toBe(false);
    });

    test('should reject JavaScript protocol', () => {
      const result = sanitizer.sanitizeURL('javascript:alert("xss")');
      expect(result.isValid).toBe(false);
    });

    test('should reject file protocol', () => {
      const result = sanitizer.sanitizeURL('file:///etc/passwd');
      expect(result.isValid).toBe(false);
    });

    test('should reject data protocol', () => {
      const result = sanitizer.sanitizeURL('data:text/html,<script>alert("xss")</script>');
      expect(result.isValid).toBe(false);
    });
  });

  describe('Invalid Inputs', () => {
    test('should reject empty string', () => {
      const result = sanitizer.sanitizeURL('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('URL cannot be empty');
    });

    test('should reject null', () => {
      const result = sanitizer.sanitizeURL(null);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('URL cannot be empty');
    });

    test('should reject undefined', () => {
      const result = sanitizer.sanitizeURL(undefined);
      expect(result.isValid).toBe(false);
    });

    test('should reject non-string input', () => {
      const result = sanitizer.sanitizeURL(123);
      expect(result.isValid).toBe(false);
    });
  });

  describe('Malformed URLs', () => {
    test('should reject malformed HTTPS URL', () => {
      const result = sanitizer.sanitizeURL('https://');
      expect(result.isValid).toBe(false);
    });

    test('should reject invalid URL format', () => {
      const result = sanitizer.sanitizeURL('justsometext');
      expect(result.isValid).toBe(false);
    });
  });

  describe('Suspicious URLs', () => {
    test('should reject localhost', () => {
      const result = sanitizer.sanitizeURL('https://localhost');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('URL appears to be suspicious or malicious');
    });

    test('should reject 127.0.0.1', () => {
      const result = sanitizer.sanitizeURL('https://127.0.0.1');
      expect(result.isValid).toBe(false);
    });

    test('should reject private IP 192.168.x.x', () => {
      const result = sanitizer.sanitizeURL('https://192.168.1.1');
      expect(result.isValid).toBe(false);
    });

    test('should reject private IP 10.x.x.x', () => {
      const result = sanitizer.sanitizeURL('https://10.0.0.1');
      expect(result.isValid).toBe(false);
    });
  });

  describe('Multiple URL Processing', () => {
    test('should filter and return only valid HTTPS URLs', () => {
      const urls = [
        'https://valid1.com',
        'http://invalid.com',
        'ftp://invalid.com',
        'https://valid2.com'
      ];
      const validUrls = sanitizer.getValidURLs(urls);
      expect(validUrls).toHaveLength(2);
      expect(validUrls[0]).toContain('https://valid1.com');
      expect(validUrls[1]).toContain('https://valid2.com');
    });
  });

  describe('Content Upgrade to HTTPS', () => {
    test('should upgrade HTTP URLs in content to HTTPS', () => {
      const content = 'Visit http://example.com and http://blog.example.com';
      const upgraded = sanitizer.upgradeContentToHttps(content);
      expect(upgraded).toContain('https://example.com');
      expect(upgraded).toContain('https://blog.example.com');
      expect(upgraded).not.toContain('http://');
    });

    test('should keep HTTPS URLs unchanged', () => {
      const content = 'Already secure: https://example.com';
      const upgraded = sanitizer.upgradeContentToHttps(content);
      expect(upgraded).toBe(content);

    
    });
  });
});
