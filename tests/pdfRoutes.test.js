// tests/pdfRoutes.test.js

jest.mock('../src/utils/logger');
const request = require('supertest');
const nock = require('nock');
const fs = require('fs');

// ✅ Correctly mock the Puppeteer service
jest.mock('../src/services/puppeteerConverter', () => ({
  blogToPDF: jest.fn(async (url) => {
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

// Clean up
afterAll(() => {
  server.close();
  nock.cleanAll();
  const mockFile = `${__dirname}/mock-pdf-file.pdf`;
  if (fs.existsSync(mockFile)) fs.unlinkSync(mockFile);
});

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
});
