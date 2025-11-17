const js = require("@eslint/js");

module.exports = [

  // Backend Node environment
  {
    files: ["backend/**/*.js"],
    ...js.configs.recommended,
    languageOptions: {
      sourceType: "script",
      globals: {
        require: "readonly",
        module: "readonly",
        exports: "readonly",
        process: "readonly",
        __dirname: "readonly",
        setTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        global: "readonly",
        Buffer: "readonly",
        URL: "readonly",
      },
    },
    rules: {
      "no-unused-vars": "off",
    },
  },

  // Frontend browser + JSX
  {
    files: ["frontend-app/**/*.js"],
    ...js.configs.recommended,
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        document: "readonly",
        window: "readonly",
        navigator: "readonly",
        console: "readonly",
        requestAnimationFrame: "readonly",
        cancelAnimationFrame: "readonly",
        Blob: "readonly",
        setTimeout: "readonly",
      },
    },
    rules: {
      "no-empty": "off",
      "no-unused-vars": "warn",
    },
  },

  // Jest test environment
  {
    files: ["tests/**/*.js"],
    ...js.configs.recommended,
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        jest: "readonly",
        describe: "readonly",
        test: "readonly",
        expect: "readonly",
        beforeAll: "readonly",
        beforeEach: "readonly",
        afterAll: "readonly",
        afterEach: "readonly",

        require: "readonly",
        Buffer: "readonly",
        URL: "readonly",
        document: "readonly",
        window: "readonly",
        navigator: "readonly",
        console: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
      },
    },
    rules: {
      "no-unused-vars": "warn",
    },
  },

  // Ignore junk
  {
    ignores: [
      "node_modules/",
      "backend/node_modules/",
      "frontend-app/node_modules/",
      "coverage/",
      "dist/",
      "build/",
      "*.test.skip.js",
    ],
  },
];
