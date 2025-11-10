const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   POST api/admin/register
// @desc    Register an admin user (for demo purposes)
// @access  Public
router.post('/register', register);

// @route   POST api/admin/login
// @desc    Authenticate admin and get token
// @access  Public
router.post('/login', login);

// @route   GET api/admin/dashboard
// @desc    A sample protected route
// @access  Private (requires token)
router.get('/dashboard', authMiddleware, (req, res) => {
  res.json({
    message: `Welcome to the admin dashboard, ${req.user.username}!`,
    user: req.user,
  });
});

module.exports = router;