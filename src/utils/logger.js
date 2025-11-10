const winston = require('winston');
const { format } = winston;
const { combine, timestamp, printf, splat } = format;

// Define patterns for sensitive data
const SENSITIVE_PATTERNS = {
  // Pattern for emails
  email: /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
  
  // Pattern for passwords (e.g., in JSON strings or logs)
  // Looks for "password": "...", 'password': '...', password=...
  password: [
    /("password"\s*:\s*")[^"]*(")/g,
    /('password'\s*:\s*')[^']*(')/g,
    /(password\s*=\s*)[^\s,]+/g,
  ],
};

// Custom sanitizer format for Winston
const sanitizer = format((info) => {
  let message = info.message;

  // Mask emails
  message = message.replace(SENSITIVE_PATTERNS.email, '[EMAIL_MASKED]');

  // Mask passwords
  SENSITIVE_PATTERNS.password.forEach((pattern) => {
    message = message.replace(pattern, (match, p1, p2) => {
      // Reconstruct the string with a mask
      if (p1 && p2) return `${p1}[PASSWORD_MASKED]${p2}`; // For patterns with quotes
      if (p1) return `${p1}[PASSWORD_MASKED]`; // For pattern password=...
      return match;
    });
  });

  info.message = message;
  return info;
});

// Define the log format
const logFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${message}`;
});

// Create the logger
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'warn' : 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    splat(),      // Necessary for logging objects
    sanitizer(),  // Apply our custom sanitizer
    logFormat     // Apply the final print format
  ),
  transports: [
    new winston.transports.Console(),
    // In a real app, you'd add file transports here
    // new winston.transports.File({ filename: 'error.log', level: 'error' }),
    // new winston.transports.File({ filename: 'combined.log' }),
  ],
});

module.exports = logger;