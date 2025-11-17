const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController.js");
const authMiddleware = require("../middleware/authMiddleware");

// @route POST /api/admin/register
// @access Public
router.post("/register", register);

// @route POST /api/admin/login
// @access Public
router.post("/login", login);

// @route GET /api/admin/dashboard
// @desc Protected route — React uses this after login to get user info
// @access Private
router.get("/dashboard", authMiddleware, (req, res) => {
  res.json({
    message: `Welcome to the admin dashboard, ${req.user.username}!`,
    user: req.user,
  });
});

module.exports = router;
