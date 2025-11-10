const express = require('express');
const dotenv = require('dotenv');
const adminRoutes = require('./routes/adminRoutes');
const logger = require('./utils/logger'); // <-- 1. IMPORT THE LOGGER

// Load environment variables from .env file
dotenv.config();

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Mount the admin routes
app.use('/api/admin', adminRoutes);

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