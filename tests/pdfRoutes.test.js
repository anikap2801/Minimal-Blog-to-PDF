/**
 * @jest-environment node
 */
require('dotenv').config();

jest.mock('../backend/src/utils/logger');
const request = require('supertest');
const nock = require('nock');
const fs = require('fs');

// This is Mock Puppeteer service
jest.mock('../backend/src/services/puppeteerConverter', () => ({
  blogToPDF: jest.fn(async (_) => {
    const fs = require('fs');
    const path = require('path');
    const tempFile = path.join(__dirname, 'mock-pdf-file.pdf');
    fs.writeFileSync(tempFile, 'fake pdf data');
    return tempFile;
  }),
}));

// Only import app (prevents auto server start)
const { app } = require('../backend/src/server.js');

const MOCK_HTML = '<html><body><p>This is the first paragraph.</p><p>This is the second.</p></body></html>';
const TEST_URL = 'https://fake-blog-url.com';

// Helper: Register + Login admin → return token
async function registerAndLoginAdmin(app) {
  const testUser = {
    username: `admin_${Date.now()}`,
    password: 'StrongPass123!'
  };

  await request(app).post('/api/admin/register').send(testUser);
  const loginRes = await request(app).post('/api/admin/login').send(testUser);
  return loginRes.body.token;
}

// Cleanup
afterAll(() => {
  nock.cleanAll();
  const mockFile = `${__dirname}/mock-pdf-file.pdf`;
  if (fs.existsSync(mockFile)) fs.unlinkSync(mockFile);
});

describe('PDF API Integration - Full System Behavior', () => {

  test('should fetch, extract, and return PDF on success', async () => {
    nock(TEST_URL).get('/').reply(200, MOCK_HTML, { 'Content-Type': 'text/html' });

    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: TEST_URL + '/' });

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/pdf/i);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('should return 400 if no URL provided', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('URL cannot be empty');
  });

  test('should return 200 (fallback PDF) if external fetch fails', async () => {
    nock(TEST_URL).get('/bad-link').reply(500);

    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: TEST_URL + '/bad-link' });

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/pdf/i);
  });

  test('should handle Puppeteer PDF conversion correctly', async () => {
    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: TEST_URL });

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/pdf/i);
    expect(response.headers['content-disposition']).toContain('attachment');
  });

  test('should return 400 for invalid URL during Puppeteer conversion', async () => {
    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: 'not-a-valid-url' });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/Invalid URL format/i);
  });

  test('should return 500 if Puppeteer conversion fails', async () => {
    const { blogToPDF } = require('../backend/src/services/puppeteerConverter');
    blogToPDF.mockRejectedValueOnce(new Error('Simulated Puppeteer failure'));

    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: TEST_URL });

    expect(response.status).toBe(500);
    expect(response.body.message).toMatch(/Render failed/i);
  });

  // Parser Integration
  describe('Parser API Integration - Blog Parsing & Monitoring', () => {
    let testToken = '';

    beforeAll(async () => {
      testToken = await registerAndLoginAdmin(app);

      // Set minimal safe rules
      await request(app)
        .post('/api/parser/update-rules')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          summary: "<p class='summary'>(.*?)</p>"
        });
    });

    test('should allow admin to update parsing rules successfully', async () => {
      const response = await request(app)
        .post('/api/parser/update-rules')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          summary: "<p class='summary'>(.*?)</p>"
        });

      expect(response.status).toBe(200);
    });

    test('should return conversion logs including previous parsing activity', async () => {
      const response = await request(app)
        .get('/api/parser/logs')
        .set('Authorization', `Bearer ${testToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.logs)).toBe(true);
    });
  });
});
