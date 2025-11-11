jest.mock('../src/utils/logger');
const request = require('supertest'); // For making fake API requests
const nock = require('nock'); // For "faking" the axios.get call
const { app, server } = require('../src/server'); // Import your app

// --- This is the fake HTML we will "get" from our fake URL ---
const MOCK_HTML = '<html><body><p>This is the first paragraph.</p><p>This is the second.</p></body></html>';
const TEST_URL = 'http://fake-blog-url.com';

// This runs AFTER all tests are finished
afterAll(() => {
  server.close(); // Close the server so Jest can exit safely
  nock.cleanAll(); // Clean up all 'nock' fakes
});

describe('PDF API - Integration Tests', () => {

  // --- Test Case 1: The "Happy Path" (Everything works) ---
  it('should fetch, extract, and return a PDF on success', async () => {
    
    // 1. "Fake" the external URL fetch
    // Tell nock to intercept any GET request to TEST_URL
    nock(TEST_URL)
      .get('/')
      .reply(200, MOCK_HTML, { 'Content-Type': 'text/html' }); // Reply with our fake HTML

    // 2. Make the API call to our own server
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: TEST_URL + '/' }); // Send the URL in the body

    // 3. Check the response
    expect(response.status).toBe(200); // Check for a 200 OK
    expect(response.headers['content-type']).toBe('application/pdf'); // Check if it's a PDF
    expect(response.body.length).toBeGreaterThan(500); // Check the file is not empty
  });

  // --- Test Case 2: Failure (User doesn't send a URL) ---
  it('should return a 400 error if no URL is provided', async () => {
    
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({}); // Send an empty body

    // Check for the error
    expect(response.status).toBe(400);
    // --- FIX 1: Updated to expect the new standardized error message ---
    expect(response.body.message).toBe('Invalid URL provided. Please enter a valid URL (e.g., https://example.com).');
  });

  // --- Test Case 3: Failure (The external website is down) ---
  it('should return a 500 error if the external fetch fails', async () => {
    
    // 1. "Fake" the external URL fetch to fail
    nock(TEST_URL)
      .get('/bad-link')
      .reply(500); // Make the fake website return a 500 error

    // 2. Make the API call
    const response = await request(app)
      .post('/api/pdf/generate')
      .send({ url: TEST_URL + '/bad-link' });

    // 3. Check that our server caught the error and sent its own 500
    expect(response.status).toBe(500);
    // --- FIX 2: Updated to expect the more specific 500 error message ---
    expect(response.body.message).toBe('Server error while processing PDF');
  }, 10000);

});