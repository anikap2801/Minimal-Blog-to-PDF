// server.js (FINAL - integrated with parserRoutes)

const express = require('express');
const dotenv = require('dotenv');
const adminRoutes = require('./routes/adminRoutes');
const pdfRoutes = require('./routes/pdfRoutes');
const parserRoutes = require('./routes/parserRoutes'); // ✅ Correct path
const logger = require('./utils/logger');

// Load environment variables from .env file
dotenv.config();

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Mount routes
app.use('/api/admin', adminRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/parser', parserRoutes); // ✅ Mount parser routes

// Root route
app.get('/', (req, res) => {
  res.send('Blog to PDF Converter API is running...');
});

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

module.exports = { app, server };
