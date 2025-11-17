/**
 * @jest-environment node
 */
const request = require('supertest');
const { app, server } = require('../backend/src/server');

afterAll((done) => {
  server.close(done);
});

describe('POST /api/pdf/generate URL Validation (URLSanitizer)', () => {
  
  test('should return 400 for HTTP URL (HTTPS only)', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'http://example.com' });
    
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('Only HTTPS protocol is allowed');
  });

  test('should return 400 for invalid URL string', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'not_a_real_url' });
    
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('Invalid URL format');
  });

  test('should return 400 for URL without protocol', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'example.com' });
    
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('Invalid URL format');
  });

  test('should return 400 for empty URL string', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: '' });
    
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('URL cannot be empty');
  });

  test('should return 400 for missing URL (empty body)', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({});
    
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('URL cannot be empty');
  });

  test('should return 400 for localhost', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'https://localhost' });
    
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('suspicious or malicious');
  });

  test('should return 400 for IP address', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'https://192.168.1.1' });
    
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('suspicious or malicious');
  });
});
