// tests/timeout.test.js

require('dotenv').config();
const request = require('supertest');
const { app, server } = require('../src/server');

afterAll((done) => {
  server.close(() => {
    done();
  });
});

describe('PDF Generation Timeout Tests', () => {
  
  test('should return 408 if PDF generation takes too long', async () => {
    // This URL will delay response by 15 seconds, triggering timeout
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'https://httpbin.org/delay/15' })
      .timeout(12000); // Allow test to wait 12 seconds
    
    // Should timeout with 408
    expect(response.status).toBe(408);
    expect(response.body.message).toMatch(/took longer than expected|timeout|Please try again/i);
    expect(response.body).toHaveProperty('duration');
  }, 15000); // Jest test timeout: 15 seconds
  
  test('should complete quickly for fast pages', async () => {
    const startTime = Date.now();
    
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'https://example.com' });
    
    const duration = Date.now() - startTime;
    
    // Should complete within 10 seconds
    expect(duration).toBeLessThan(10000);
    
    // Should succeed
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('application/pdf');
  }, 12000);
  
  test('should log duration for Puppeteer conversion', async () => {
    const startTime = Date.now();
    
    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: 'https://example.com' });
    
    const duration = Date.now() - startTime;
    
    // Should complete within 10 seconds
    expect(duration).toBeLessThan(10000);
    
    // Response should be PDF
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('application/pdf');
  }, 15000);

  test('should return 408 for Puppeteer timeout on slow pages', async () => {
    // httpbin.org/delay/12 will take 12 seconds, exceeding our 10-second limit
    const response = await request(app)
      .post('/api/pdf/convert')
      .send({ url: 'https://httpbin.org/delay/12' })
      .timeout(13000);
    
    expect(response.status).toBe(408);
    expect(response.body.message).toMatch(/took longer than expected|timeout|Please try again/i);
    expect(response.body).toHaveProperty('duration');
  }, 15000);

  test('should verify timeout is enforced within 10 seconds', async () => {
    const startTime = Date.now();
    
    // Use a URL that will definitely take longer than 10 seconds
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'https://httpbin.org/delay/20' })
      .timeout(12000);
    
    const duration = Date.now() - startTime;
    
    // Should timeout within 10 seconds (allowing 1.5s buffer for processing)
    expect(duration).toBeGreaterThan(8000); // At least 8 seconds (from fetchBlogContent)
    expect(duration).toBeLessThan(11000); // But less than 11 seconds
    expect(response.status).toBe(408);
    expect(response.body).toHaveProperty('duration');
  }, 15000);
});


