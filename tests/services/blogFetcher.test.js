const { fetchBlogContent } = require('../../src/services/blogFetcher');
const httpClient = require('../../src/utils/httpClient');
const logger = require('../../src/utils/logger');

jest.mock('../../src/utils/httpClient');
jest.mock('../../src/utils/logger');

describe('blogFetcher', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return data on successful first attempt', async () => {
    const mockHtml = '<html><body>Blog content</body></html>';
    httpClient.get.mockResolvedValue({ data: mockHtml });
    
    const url = 'https://success.com';
    const data = await fetchBlogContent(url);
    
    expect(data).toContain('Blog content');
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith(url, expect.any(Object));
    expect(logger.error).not.toHaveBeenCalled();
  });

  test('should throw error and log if all retries fail', async () => {
    const mockError = new Error('ECONNRESET 503 Service Unavailable');
    httpClient.get.mockRejectedValue(mockError);
    
    const url = 'https://fail.com';
    
    await expect(fetchBlogContent(url)).rejects.toThrow(
      'Failed to fetch blog content after all retries.'
    );
    
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });
});
