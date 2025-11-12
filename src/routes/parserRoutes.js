// src/routes/parserRoutes.js

const express = require('express');
const router = express.Router();
const blogParser = require('../services/blogParser');
const authMiddleware = require('../middleware/authMiddleware');
const logger = require('../utils/logger');

// ✅ Protected route: update parsing rules
router.post('/update-rules', authMiddleware, (req, res) => {
  try {
    const newRules = req.body;
    if (!newRules || typeof newRules !== 'object') {
      return res.status(400).json({ message: 'Invalid rules format' });
    }
    blogParser.updateParsingRules(newRules);
    res.json({ message: 'Parsing rules updated successfully.' });
  } catch (err) {
    logger.error(`[Parser] Error updating rules: ${err.message}`);
    res.status(500).json({ message: 'Failed to update parsing rules' });
  }
});

// ✅ Protected route: parse HTML
router.post('/parse', authMiddleware, (req, res) => {
  try {
    const { html } = req.body;
    if (!html) {
      return res.status(400).json({ message: 'HTML content is required' });
    }
    const result = blogParser.parseBlog(html);
    res.json({ parsedData: result });
  } catch (err) {
    logger.error(`[Parser] Error parsing HTML: ${err.message}`);
    res.status(500).json({ message: 'Error during parsing' });
  }
});

// ✅ Admin route: get parser logs
router.get('/logs', authMiddleware, (req, res) => {
  res.json({ logs: blogParser.getSummary() });
});

module.exports = router;
