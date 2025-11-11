const request = require('supertest');
const { app, server } = require('../src/server'); // Import app and server from your server.js

// This file implements Subtask 4 (Backend Unit Tests) for the URL Validation User Story.
// Jest will automatically find and run this file.

// We must close the server after all tests are done,
// otherwise Jest might hang.
afterAll((done) => {
  server.close(done);
});

describe('POST /api/pdf/generate URL Validation', () => {

  it('should return 400 for an invalid URL string', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'not_a_real_url' });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('Invalid URL provided');
  });

  it('should return 400 for a URL without a protocol (e.g., example.com)', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: 'example.com' });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('Invalid URL provided');
  });

  it('should return 400 for an empty URL string', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: '' });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('Invalid URL provided');
  });

  it('should return 400 for a missing URL (empty body)', async () => {
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({}); // Empty body

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toContain('Invalid URL provided');
  });

  // Note: We are NOT testing a *valid* URL here (e.g., https://example.com)
  // because that would require mocking the 'axios' call, which is part of your *other* user stories.
  // These 4 tests are sufficient to prove *this* user story (validation) is complete.
});