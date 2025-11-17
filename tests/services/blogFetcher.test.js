/**
 * @jest-environment node
 */

// Mock global fetch used by blogFetcher
global.fetch = jest.fn();

/**
 * @jest-environment node
 */

global.fetch = jest.fn();

// Corrected relative paths
const logger = require('../../backend/src/utils/logger');
jest.spyOn(logger, 'error').mockImplementation(() => {});
jest.spyOn(logger, 'info').mockImplementation(() => {});
jest.spyOn(logger, 'warn').mockImplementation(() => {});

const { fetchBlogContent } = require('../../backend/src/services/blogFetcher');




describe('blogFetcher Service', () => {
  
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should return data on successful first attempt', async () => {
    const url = 'https://example.com/success';

    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => 'Valid Content'
    });

    const data = await fetchBlogContent(url);
    expect(data).toBe('Valid Content');
  });

  test('should throw error and log if all retries fail', async () => {
    const url = 'https://example.com/fail';

    global.fetch.mockResolvedValueOnce({ ok: false, status: 404 });
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404 });

    await expect(fetchBlogContent(url)).rejects.toThrow(
      'Failed to fetch blog content after all retries'
    );

    // Ensure logger was triggered for retry failures
    expect(logger.error).toHaveBeenCalled();
  });
});
