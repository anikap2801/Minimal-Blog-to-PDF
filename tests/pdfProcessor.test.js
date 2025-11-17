const { extractMainContent, extractMainContentWithStats } = require('../backend/src/utils/pdfProcessor');

describe('pdfProcessor - Unit Tests', () => {
  describe('extractMainContent', () => {
    test('should extract paragraphs from main or article tag', () => {
      const sampleHtml = `
        <html>
          <body>
            <nav>This is a nav</nav>
            <main>
              <h1>A Title</h1>
              <p>This is paragraph one.</p>
              <p>  This is paragraph two (with spaces).  </p>
              <img src="test.jpg" />
            </main>
            <footer>This is a footer</footer>
          </body>
        </html>`;
      
      const expected = [
        'This is paragraph one.',
        'This is paragraph two (with spaces).'
      ];
      const result = extractMainContent(sampleHtml);
      expect(result).toEqual(expected);
    });

    test('should remove unwanted elements like navs, scripts, footers', () => {
      const sampleHtml = `
        <body>
          <script>console.log("bad")</script>
          <p>This is the real content.</p>
          <footer>This should be removed.</footer>
        </body>`;
      
      const expected = ['This is the real content.'];
      const result = extractMainContent(sampleHtml);
      expect(result).toEqual(expected);
    });

    test('should return empty array if no paragraphs found', () => {
      const sampleHtml = '<main><h1>Just a title</h1><div>No paragraphs.</div></main>';
      const result = extractMainContent(sampleHtml);
      expect(result).toEqual([]);
    });

    test('should throw error for invalid HTML input', () => {
      expect(() => extractMainContent(null)).toThrow('Invalid HTML input');
      expect(() => extractMainContent(undefined)).toThrow('Invalid HTML input');
    });

    // NEW SECURITY TESTS
    test('should remove JavaScript from content', () => {
      const sampleHtml = `
        <main>
          <script>alert('xss')</script>
          <p>Safe paragraph</p>
        </main>`;
      
      const result = extractMainContent(sampleHtml);
      expect(result).toEqual(['Safe paragraph']);
    });

    test('should remove iframes from content', () => {
      const sampleHtml = `
        <main>
          <iframe src="https://evil.com"></iframe>
          <p>Safe paragraph</p>
        </main>`;
      
      const result = extractMainContent(sampleHtml);
      expect(result).toEqual(['Safe paragraph']);
    });

    test('should remove inline event handlers', () => {
      const sampleHtml = `
        <main>
          <p onclick="alert('xss')">This paragraph has onclick</p>
        </main>`;
      
      const result = extractMainContent(sampleHtml);
      expect(result).toEqual(['This paragraph has onclick']);
    });
  });

  describe('extractMainContentWithStats', () => {
    test('should return content and sanitization statistics', () => {
      const sampleHtml = `
        <main>
          <script>bad()</script>
          <iframe src="evil.com"></iframe>
          <p onclick="bad()">Paragraph 1</p>
          <p>Paragraph 2</p>
        </main>`;
      
      const result = extractMainContentWithStats(sampleHtml);
      
      expect(result.paragraphs).toEqual(['Paragraph 1', 'Paragraph 2']);
      expect(result.removed.scripts).toBe(1);
      expect(result.removed.iframes).toBe(1);
      expect(result.removed.eventHandlers).toBe(1);
    });

    test('should handle HTML with multiple dangerous elements', () => {
      const sampleHtml = `
        <main>
          <script>bad1()</script>
          <script>bad2()</script>
          <iframe src="a.com"></iframe>
          <iframe src="b.com"></iframe>
          <object data="bad.swf"></object>
          <p>Safe content</p>
        </main>`;
      
      const result = extractMainContentWithStats(sampleHtml);
      expect(result.paragraphs).toEqual(['Safe content']);
      expect(result.removed.scripts).toBe(2);
      expect(result.removed.iframes).toBe(2);
      expect(result.removed.otherDangerous).toBeGreaterThanOrEqual(1);
    });
  });
});
