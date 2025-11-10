const logger = require('../src/utils/logger');
const winston = require('winston');

// 1. Create a custom mock transport
// This class will capture logs in its `this.logs` array
class MockTransport extends winston.Transport {
  constructor(opts) {
    super(opts);
    this.logs = []; // This array will store our log messages
  }

  // The 'log' method is what Winston calls on a transport
  log(info, callback) {
    this.logs.push(info); // Store the log info object
    callback(); // Signal that logging is complete
  }
}

describe('Log Sanitizer', () => {
  let mockTransport;

  // 2. Before each test:
  beforeEach(() => {
    // Create a new, fresh instance of our mock transport
    mockTransport = new MockTransport();
    
    // Clear any existing transports (like the real Console)
    // from the logger to ensure we *only* use our mock.
    logger.clear();
    
    // Add our mock transport to the logger
    logger.add(mockTransport);
  });

  // 3. After each test, restore the logger to its original state
  afterEach(() => {
    logger.clear(); // Remove our mock transport
    // Add the default console transport back in, so the logger
    // works as normal outside of tests.
    logger.add(new winston.transports.Console());
  });

  it('should mask emails in log messages', () => {
    const sensitiveEmail = 'test.user@example.com';
    
    // Act: Write the log. The logger will pass this to our MockTransport.
    logger.info(`This log contains a sensitive email: ${sensitiveEmail}`);

    // Assert: Check the logs captured by our mock transport
    expect(mockTransport.logs.length).toBe(1);
    
    // THIS IS THE FIXED LINE:
    const output = mockTransport.logs[0].message; 
    
    expect(output).not.toContain(sensitiveEmail);
    expect(output).toContain('[EMAIL_MASKED]');
  });

  it('should mask passwords in log messages', () => {
    const sensitivePass = 'my_secret_password!@#';
    
    // Act: Write the log
    logger.warn(`This log contains a sensitive password=${sensitivePass}`);

    // Assert
    expect(mockTransport.logs.length).toBe(1);

    // THIS IS THE FIXED LINE:
    const output = mockTransport.logs[0].message;
    
    expect(output).not.toContain(sensitivePass);
    expect(output).toContain('password=[PASSWORD_MASKED]');
  });

  it('should not mask safe log messages', () => {
    const safeMessage = 'This is a safe message.';
    
    // Act: Write the log
    logger.info(safeMessage);

    // Assert
    expect(mockTransport.logs.length).toBe(1);

    // THIS IS THE FIXED LINE:
    const output = mockTransport.logs[0].message;

    expect(output).toContain(safeMessage);
    expect(output).not.toContain('[EMAIL_MASKED]');
    expect(output).not.toContain('[PASSWORD_MASKED]');
  });
});