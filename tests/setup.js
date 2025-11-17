// tests/setup.js
// Polyfill File constructor for cheerio/undici
if (typeof File === "undefined") {
  global.File = class File extends Blob {
    constructor(chunks, filename, options = {}) {
      super(chunks, options);
      this.name = filename;
      this.lastModified = options.lastModified || Date.now();
    }
  };
}


// Load env variables for tests
require("dotenv").config();

// Polyfill Web Streams API for msw/interceptors (TransformStream)
// Use the ponyfill which provides a full TransformStream implementation
try {
  require('web-streams-polyfill/ponyfill');
} catch (e) {
  // If not installed, the file will still fall back to existing minimal shim below.
}

// Ensure JWT_SECRET exists so auth tests don't crash
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "supersecretkey";
}

// Polyfill TextEncoder / TextDecoder for libraries that expect them (cuid2, etc.)
const { TextEncoder, TextDecoder } = require("util");

if (typeof global.TextEncoder === "undefined") {
  global.TextEncoder = TextEncoder;
}

if (typeof global.TextDecoder === "undefined") {
  global.TextDecoder = TextDecoder;
}

// Polyfill setImmediate for environments that may not provide it
if (typeof global.setImmediate === 'undefined') {
  global.setImmediate = (fn, ...args) => setTimeout(fn, 0, ...args);
}

// React Testing Library matchers (toBeInTheDocument, etc.)
require("@testing-library/jest-dom");

// Optionally silence noisy console logs *only* in test mode
if (process.env.NODE_ENV === "test") {
  global.console = {
    ...console,
    log: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    // keep warnings & errors visible
    warn: console.warn,
    error: console.error,
  };
}

// Minimal polyfills for global Fetch API pieces used by certain test helpers
// (some interceptor libraries expect `Response`/`Request` global classes).
if (typeof global.Response === "undefined") {
  class PolyResponse {
    constructor(body = null, init = {}) {
      this._body = body;
      this.status = init.status || 200;
      // Prefer a Headers-like object
      this.headers = typeof global.Headers !== 'undefined' ? new global.Headers(init.headers || {}) : (init.headers || {});
    }
    text() {
      if (typeof this._body === "string") return Promise.resolve(this._body);
      return Promise.resolve(JSON.stringify(this._body));
    }
    json() {
      if (typeof this._body === "string") return Promise.resolve(JSON.parse(this._body));
      return Promise.resolve(this._body);
    }
  }
  global.Response = PolyResponse;
}

if (typeof global.Request === "undefined") {
  class PolyRequest {
    constructor(input, init = {}) {
      this.input = input;
      this.init = init;
    }
  }
  global.Request = PolyRequest;
}

// Minimal Headers polyfill to satisfy libraries expecting the Web Fetch Headers API
if (typeof global.Headers === 'undefined') {
  class PolyHeaders {
    constructor(init = {}) {
      this.map = {};
      if (init instanceof PolyHeaders) {
        init.forEach((v, k) => this.append(k, v));
      } else if (init && typeof init === 'object') {
        Object.keys(init).forEach(k => this.append(k, init[k]));
      }
    }
    append(key, value) {
      const k = String(key).toLowerCase();
      if (!this.map[k]) this.map[k] = [];
      this.map[k].push(String(value));
    }
    get(key) {
      const k = String(key).toLowerCase();
      return this.map[k] ? this.map[k].join(', ') : null;
    }
    forEach(cb) {
      Object.keys(this.map).forEach(k => cb(this.map[k].join(', '), k));
    }
    has(key) {
      return !!this.map[String(key).toLowerCase()];
    }
  }
  global.Headers = PolyHeaders;
}

// Ensure TransformStream exists for libraries that depend on Web Streams API
// Try Node's `stream/web` first, then fall back to a minimal shim.
if (typeof global.TransformStream === 'undefined') {
  try {
    // Node 16.7+ exposes web streams in `stream/web`
     
    const { TransformStream } = require('stream/web');
    if (TransformStream) global.TransformStream = TransformStream;
  } catch (e) {
    // Minimal fallback shim: provides a no-op TransformStream constructor so
    // code that checks for existence won't throw. This shim does NOT fully
    // implement web streams but is sufficient for our tests which only need
    // the symbol to exist when msw interceptors load.
    // If deeper functionality is required, install `web-streams-polyfill`.
    global.TransformStream = class {
      constructor() {
        this.readable = {
          getReader: () => ({ read: async () => ({ done: true }) }),
        };
        this.writable = {
          getWriter: () => ({ write: async () => {}, close: async () => {} }),
        };
      }
    };
  }
}
