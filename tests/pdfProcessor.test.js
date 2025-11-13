const { extractMainContent } = require('../src/utils/pdfProcessor');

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
  });
});
