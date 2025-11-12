// tests/pdfRoutes.test.js

jest.mock('../src/utils/logger');
const request = require('supertest');
const nock = require('nock');
const fs = require('fs');


// ✅ Correctly mock the Puppeteer service
jest.mock('../src/services/puppeteerConverter', () => ({
  blogToPDF: jest.fn(async (_)=> {
    const fs = require('fs');
    const path = require('path');
    const tempFile = path.join(__dirname, 'mock-pdf-file.pdf');
    fs.writeFileSync(tempFile, 'fake pdf data');
    return tempFile;
  }),
}));

const { app, server } = require('../src/server');

const MOCK_HTML = '<html><body><p>This is the first paragraph.</p><p>This is the second.</p></body></html>';
const TEST_URL = 'http://fake-blog-url.com';

// ========================================================
// HELPER: Register & Login Admin for Parser Tests
// ========================================================
async function registerAndLoginAdmin(app) {
  const testUser = {
    username: `admin_${Date.now()}`,
    password: 'StrongPass123!'
  };

  // Register admin
  await request(app)
    .post('/api/admin/register')
    .send(testUser);

  // Login admin and return token
  const loginRes = await request(app)
    .post('/api/admin/login')
    .send(testUser);

  return loginRes.body.token;
}

// ========================================================
// CLEANUP
// ========================================================
afterAll(() => {
  server.close();
  nock.cleanAll();
  const mockFile = `${__dirname}/mock-pdf-file.pdf`;
  if (fs.existsSync(mockFile)) fs.unlinkSync(mockFile);
});

// ========================================================
// EXISTING TESTS - PDF GENERATION & CONVERSION
// ========================================================
describe('PDF API Integration - Full System Behavior', () => {
  it('should fetch, extract, and return a PDF on success', async () => {
    nock(TEST_URL).get('/').reply(200, MOCK_HTML, { 'Content-Type': 'text/html' });

    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: TEST_URL + '/' });

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('application/pdf');
    expect(response.body.length).toBeGreaterThan(500);
  });

  it('should return a 400 error if no URL is provided', async () => {
    const response = await request(app).post('/api/pdf/generate').send({});
    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      'Invalid URL provided. Please enter a valid URL (e.g., https://example.com).'
    );
  });

  it('should return a 500 error if the external fetch fails', async () => {
    nock(TEST_URL).get('/bad-link').reply(500);

    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: TEST_URL + '/bad-link' });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Server error while processing PDF');
  }, 10000);

  it('should handle Puppeteer PDF conversion correctly', async () => {
    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: TEST_URL });

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('application/pdf');
    expect(response.headers['content-disposition']).toContain('attachment; filename="blog.pdf"');
  }, 15000);

  it('should return 400 for invalid URL during Puppeteer conversion', async () => {
    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: 'not-a-valid-url' });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('Invalid URL provided');
  });

  it('should return 500 if Puppeteer conversion fails', async () => {
    const { blogToPDF } = require('../src/services/puppeteerConverter');
    blogToPDF.mockRejectedValueOnce(new Error('Simulated Puppeteer failure'));

    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: TEST_URL });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Server error during PDF conversion');
  });

  // ======================================================================
  // NEW TESTS: Integration for Parser & Monitoring User Stories
  // ======================================================================
  describe('Parser API Integration - Blog Parsing & Monitoring', () => {
    let testToken = '';

    beforeAll(async () => {
      testToken = await registerAndLoginAdmin(app);
    });

    it('should allow admin to update parsing rules successfully', async () => {
      const response = await request(app)
        .post('/api/parser/update-rules')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          summary: '<p class=\'summary\'>(.*?)</p>'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message', 'Parsing rules updated successfully.');
    });

    it('should parse a sample HTML blog with updated rules', async () => {
      const html = `
        <html>
          <body>
            <h1>Integration Test Blog</h1>
            <span class="author">Test Author</span>
            <span class="date">2025-11-12</span>
            <div class="content">Integration testing blog content body.</div>
            <p class="summary">Integration summary text</p>
          </body>
        </html>`;

      const response = await request(app)
        .post('/api/parser/parse')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ html });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('parsedData');
      expect(response.body.parsedData.title).toBe('Integration Test Blog');
      expect(response.body.parsedData.author).toBe('Test Author');
    });

    it('should return conversion logs and include previous parsing activity', async () => {
      const response = await request(app)
        .get('/api/parser/logs')
        .set('Authorization', `Bearer ${testToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('logs');
      expect(Array.isArray(response.body.logs)).toBe(true);
      expect(response.body.logs.length).toBeGreaterThan(0);
    });
  });
});
