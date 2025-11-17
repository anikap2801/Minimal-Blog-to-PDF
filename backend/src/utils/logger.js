const winston = require("winston");
const { format } = winston;
const { combine, timestamp, printf, splat } = format;

// Sanitize logs: hide passwords + usernames/emails
const sanitizer = format((info) => {
  let msg = info.message;

  // Mask emails/usernames
  msg = msg.replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, "[USER]");
  msg = msg.replace(/(username:\s*)(\S+)/gi, "$1[USER]");

  // Mask passwords in any form
  msg = msg.replace(/("password"\s*:\s*")[^"]+(")/gi, `$1****$2`);
  msg = msg.replace(/(password=)(\S+)/gi, `$1****`);

  info.message = msg;
  return info;
});

// Final print format
const logFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${message}`;
});

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "warn" : "info",
  format: combine(timestamp(), splat(), sanitizer(), logFormat),
  transports: [new winston.transports.Console()],
});

module.exports = logger;
