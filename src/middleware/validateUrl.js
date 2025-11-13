const URLSanitizer = require('../utils/urlSanitizer');
const sanitizer = new URLSanitizer();

const validateBlogUrl = (req, res, next) => {
  const { url } = req.body;
  
  const result = sanitizer.sanitizeURL(url);
  
  if (!result.isValid) {
    return res.status(400).json({
      error: 'Invalid URL',
      message: result.error
    });
  }
  
  // Attach sanitized URL to request
  req.sanitizedUrl = result.sanitizedUrl;
  next();
};

module.exports = { validateBlogUrl };
