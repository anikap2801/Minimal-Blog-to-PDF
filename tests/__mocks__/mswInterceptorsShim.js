// Simple shim to satisfy `require('@mswjs/interceptors/presets/node')` used by
// some versions of `nock`. We export an array of three lightweight interceptor
// objects that implement the minimal API `recorder.js` expects: `apply()`,
// `dispose()` and `on(event, cb)`.

function makeMockInterceptor(name) {
  const listeners = {};
  return {
    name,
    apply() {},
    dispose() {},
    on(event, cb) {
      listeners[event] = listeners[event] || [];
      listeners[event].push(cb);
    },
    // expose a way to trigger events if a test needs it (not used currently)
    __emit(event, payload) {
      (listeners[event] || []).forEach(fn => fn(payload));
    },
  };
}

const arr = [makeMockInterceptor('client-request'), makeMockInterceptor('xml-http-request'), makeMockInterceptor('fetch')];

// Support both CJS require() and ESM default imports
module.exports = arr;
module.exports.default = arr;
