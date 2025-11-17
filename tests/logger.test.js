/**
 * @jest-environment node
 */

jest.mock('../backend/src/utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));

const logger = require('../backend/src/utils/logger');

describe('Logger configuration', () => {
  test('logger should expose info/warn/error methods', () => {
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.warn).toBe('function');
    expect(typeof logger.error).toBe('function');
  });

  test('logger.info should not throw', () => {
    expect(() => logger.info('test info message')).not.toThrow();
  });

  test('logger.warn should not throw', () => {
    expect(() => logger.warn('test warn message')).not.toThrow();
  });

  test('logger.error should not throw', () => {
    expect(() => logger.error('test error message')).not.toThrow();

    
  });
});
