const { fetchBlogContent } = require('../../src/services/blogFetcher');

// Mock the dependencies
const httpClient = require('../../src/utils/httpClient');
const logger = require('../../src/utils/logger');

jest.mock('../../src/utils/httpClient'); // Mock the http client
jest.mock('../../src/utils/logger');      // Mock the logger

describe('blogFetcher', () => {

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  test('should return data on successful (first) attempt', async () => {
    const mockHtml = '<html><body>Blog content</body></html>';
    httpClient.get.mockResolvedValue({ data: mockHtml }); // Simulate success

    const url = 'http://success.com';
    const data = await fetchBlogContent(url);

    expect(data).toBe(mockHtml);
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith(url, expect.any(Object));
    expect(logger.error).not.toHaveBeenCalled(); // No error was logged
  });

  test('should throw an error and log it if all retries fail', async () => {
    const mockError = new Error('ECONNRESET 503 Service Unavailable');
    httpClient.get.mockRejectedValue(mockError); // Simulate final failure

    const url = 'http://fail.com';

    // Check that the function throws the error
    await expect(fetchBlogContent(url)).rejects.toThrow('Failed to fetch blog content after all retries.');
    
    // Check that the error was logged
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      'Failed to fetch content from http://fail.com after all retries.',
      { message: mockError.message }
    );
  });
});