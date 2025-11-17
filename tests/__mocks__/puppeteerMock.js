// Minimal puppeteer mock used globally by Jest to avoid launching real Chromium
const mockPage = {
  setJavaScriptEnabled: jest.fn(),
  setUserAgent: jest.fn(),
  goto: jest.fn(() => Promise.resolve()),
  pdf: jest.fn(() => Promise.resolve(Buffer.from('PDF'))),
  close: jest.fn(() => Promise.resolve()),
};

const mockBrowser = {
  newPage: jest.fn(() => mockPage),
  close: jest.fn(() => Promise.resolve()),
};

module.exports = {
  __mockPage: mockPage,
  __mockBrowser: mockBrowser,
  launch: jest.fn(() => Promise.resolve(mockBrowser)),
  executablePath: () => undefined,
};
