// tests/timeout.test.js

require('dotenv').config();
const request = require('supertest');
const { app, server } = require('../src/server');

afterAll((done) => {
  server.close(done);
});

describe('PDF Generation Timeout Tests', () => {
  
  test('should return 408 or 500 if PDF generation takes too long', async () => {
    // This URL will delay response by 15 seconds, triggering timeout
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'https://httpbin.org/delay/15' })
      .timeout(12000); // Allow test to wait 12 seconds
    
    // Should timeout with 408 or fail with 500
    expect([408, 500]).toContain(response.status);
    
    if (response.status === 408) {
      expect(response.body.message).toMatch(/timeout|took longer/i);
    }
  }, 15000); // Jest test timeout: 15 seconds
  
  test('should complete quickly for fast pages', async () => {
    const startTime = Date.now();
    
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'https://example.com' });
    
    const duration = Date.now() - startTime;
    
    // Should complete within 10 seconds
    expect(duration).toBeLessThan(10000);
    
    // Should succeed or fail gracefully
    expect([200, 500]).toContain(response.status);
  }, 12000);
  
  test('should log duration for Puppeteer conversion', async () => {
    const startTime = Date.now();
    
    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: 'https://example.com' });
    
    const duration = Date.now() - startTime;
    
    // Should complete within 10 seconds
    expect(duration).toBeLessThan(10000);
    
    // Response should be PDF or error
    if (response.status === 200) {
      expect(response.headers['content-type']).toBe('application/pdf');
    }
  }, 15000);
});
