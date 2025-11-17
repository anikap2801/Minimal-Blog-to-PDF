// backend/src/server.js

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const adminRoutes = require("./routes/adminRoutes");
const parserRoutes = require("./routes/parserRoutes");
const pdfRoutes = require("./routes/pdfRoutes");

const logger = require("./utils/logger");

dotenv.config();

const app = express();

// CORS support
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// JSON middleware
app.use(express.json());

// Attach routes
app.use("/api/admin", adminRoutes);
app.use("/api/pdf", pdfRoutes);
app.use("/api/parser", parserRoutes);

app.get("/", (req, res) => {
  res.send("Blog to PDF Converter API is running...");
});

let server = null;
const PORT = process.env.PORT || 4000;

// Only auto-start server if NOT testing
if (process.env.NODE_ENV !== "test") {
  server = app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
}

module.exports = { app, server };
