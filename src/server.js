// server.js (This is her file, with your 2 lines added)

const express = require('express');
const dotenv = require('dotenv');
const adminRoutes = require('./routes/adminRoutes');
const pdfRoutes = require('./routes/pdfRoutes'); // <-- 1. YOUR NEW LINE
const logger = require('./utils/logger'); // <-- This was already here

// Load environment variables from .env file
dotenv.config();

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Mount the admin routes
app.use('/api/admin', adminRoutes);
app.use('/api/pdf', pdfRoutes); // <-- 2. YOUR NEW LINE

// Simple root route
app.get('/', (req, res) => {
  res.send('Blog to PDF Converter API is running...');
});

const PORT = process.env.PORT || 3000;

// Start the server
const server = app.listen(PORT, () => {
  // 2. USE THE LOGGER INSTEAD OF CONSOLE.LOG
  logger.info(`Server running on port ${PORT}`);
});

// Export the app for testing
module.exports = { app, server };