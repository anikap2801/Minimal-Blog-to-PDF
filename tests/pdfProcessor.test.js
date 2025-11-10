// This is your unit test file.
// It tests your functions without the API.

// We need to fix the path. Your code is in `src/utils/`
const { extractMainContent } = require('../src/utils/pdfProcessor');

describe('pdfProcessor - Unit Tests', () => {

  // --- Tests for User Story 2 (Extract) ---
  describe('extractMainContent', () => {

    it('should extract paragraphs from a main or article tag', () => {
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
        "This is paragraph one.",
        "This is paragraph two (with spaces)."
      ];

      const result = extractMainContent(sampleHtml);
      expect(result).toEqual(expected);
    });

    it('should remove unwanted elements like navs, scripts, and footers', () => {
      const sampleHtml = `
        <body>
          <script>console.log("bad")</script>
          <p>This is the real content.</p>
          <footer>This should be removed.</footer>
        </body>`;
      
      const expected = ["This is the real content."];
      const result = extractMainContent(sampleHtml);
      expect(result).toEqual(expected);
    });

    it('should return an empty array if no paragraphs are found', () => {
      const sampleHtml = "<main><h1>Just a title</h1><div>No paragraphs here.</div></main>";
      const result = extractMainContent(sampleHtml);
      expect(result).toEqual([]);
    });

    it('should throw an error for invalid HTML input', () => {
      // Test that the function correctly throws an error when given bad input
      expect(() => extractMainContent(null)).toThrow('Invalid HTML input');
      expect(() => extractMainContent(undefined)).toThrow('Invalid HTML input');
    });

  });

  // --- Note on User Story 1 (PDF) ---
  // We will test `generatePDF` in the *integration test*.
  // It's much more effective to test it by checking the
  // API response, rather than mocking a response stream here.

});