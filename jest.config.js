// jest.config.js (Backend Coverage Only)

module.exports = {
  rootDir: ".", 

  // Backend and React tests still run fine with jsdom
  testEnvironment: "jsdom",

  // Pick up all tests
  testMatch: ["<rootDir>/tests/**/*.test.js"],

  // Backend focus for imports
  moduleDirectories: [
    "node_modules",
    "<rootDir>/backend/src",
  ],

  transform: {
    "^.+\\.[jt]sx?$": "babel-jest",
  },

  // Allow Cheerio ESM
  transformIgnorePatterns: [
    "/node_modules/(?!ogl|cheerio)"
  ],

  moduleNameMapper: {
    "\\.(css|less|scss)$": "identity-obj-proxy",
    "^react$": "<rootDir>/node_modules/react",
    "^react-dom$": "<rootDir>/node_modules/react-dom",
    "^ogl$": "<rootDir>/tests/__mocks__/oglMock.js",
    "^puppeteer$": "<rootDir>/tests/__mocks__/puppeteerMock.js",
    "^@mswjs/interceptors/presets/node$":
      "<rootDir>/tests/__mocks__/mswInterceptorsShim.js",
  },

  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],

  // ⭐ Only backend coverage included
  collectCoverage: true,
  collectCoverageFrom: [
    "backend/src/**/*.js",

    // Ignoring non-testable infra files
    "!backend/src/server.js",
    "!backend/src/utils/logger.js",
    "!backend/src/utils/httpClient.js",
    "!backend/src/services/puppeteerConverter.js",

    // Ignoring unused legacy
    "!backend/src/controllers/blogController.js",
    "!backend/src/middleware/validateUrl.js",

    // Ignore DB storage files
    "!backend/src/data/**",

    // Ignore mocks & test helpers
    "!**/__mocks__/**"
  ],

  coverageDirectory: "<rootDir>/coverage",

  // ✔ 80% Global Minimum Coverage
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },

  testTimeout: 30000,
  verbose: true,
};
