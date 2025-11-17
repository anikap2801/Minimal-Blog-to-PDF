//tests/contentSanitizer.test.js

const ContentSanitizer = require('../backend/src/utils/contentSanitizer');

describe('ContentSanitizer - Security Tests', () => {
  let sanitizer;

  beforeEach(() => {
    sanitizer = new ContentSanitizer();
  });

  describe('JavaScript Removal', () => {
    test('should remove script tags', () => {
      const html = '<div><script>alert("xss")</script><p>Safe content</p></div>';
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('<script>');
      expect(result).not.toContain('alert');
      expect(result).toContain('Safe content');
    });

    test('should remove inline event handlers', () => {
      const html = '<button onclick="alert(\'xss\')">Click me</button>';
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('onclick');
      expect(result).toContain('Click me');
    });

    test('should remove javascript: protocol from href', () => {
      const html = '<a href="javascript:alert(\'xss\')">Link</a>';
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('javascript:');
      expect(result).toContain('Link');
    });

    test('should remove multiple types of event handlers', () => {
      const html = `
        <div onload="bad()" onmouseover="bad()">
          <img src="x" onerror="bad()">
        </div>
      `;
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('onload');
      expect(result).not.toContain('onmouseover');
      expect(result).not.toContain('onerror');
    });
  });

  describe('Iframe Removal', () => {
    test('should remove iframe tags', () => {
      const html = '<div><iframe src="https://evil.com"></iframe><p>Content</p></div>';
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('<iframe');
      expect(result).not.toContain('evil.com');
      expect(result).toContain('Content');
    });

    test('should remove multiple iframes', () => {
      const html = `
        <iframe src="bad1.com"></iframe>
        <p>Safe</p>
        <iframe src="bad2.com"></iframe>
      `;
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('iframe');
      expect(result).toContain('Safe');
    });
  });

  describe('Other Dangerous Content', () => {
    test('should remove object tags', () => {
      const html = '<object data="malicious.swf"></object><p>Content</p>';
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('<object');
      expect(result).toContain('Content');
    });

    test('should remove embed tags', () => {
      const html = '<embed src="malicious.swf"><p>Content</p>';
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('<embed');
      expect(result).toContain('Content');
    });

    test('should remove data: protocol from src', () => {
      const html = '<img src="data:text/html,<script>alert(1)</script>">';
      const result = sanitizer.sanitize(html);
      
      expect(result).not.toContain('data:');
    });
  });

  describe('sanitizeWithStats', () => {
    test('should return statistics about removed content', () => {
      const html = `
        <script>bad()</script>
        <script>bad2()</script>
        <iframe src="evil.com"></iframe>
        <button onclick="bad()">Click</button>
        <object data="bad.swf"></object>
      `;
      
      const result = sanitizer.sanitizeWithStats(html);
      
      expect(result.removed.scripts).toBe(2);
      expect(result.removed.iframes).toBe(1);
      expect(result.removed.eventHandlers).toBe(1);
      expect(result.removed.otherDangerous).toBe(1);
      expect(result.sanitizedHtml).not.toContain('script');
      expect(result.sanitizedHtml).not.toContain('iframe');
    });
  });

  describe('Edge Cases', () => {
    test('should handle empty input', () => {
      const result = sanitizer.sanitize('');
      expect(result).toBe('');
    });

    test('should handle null input', () => {
      const result = sanitizer.sanitize(null);
      expect(result).toBe('');
    });

    test('should preserve safe content', () => {
      const html = '<div><p>Hello <strong>World</strong></p></div>';
      const result = sanitizer.sanitize(html);
      
      expect(result).toContain('Hello');
      expect(result).toContain('World');
      expect(result).toContain('<strong>');

    
    });
  });
});
