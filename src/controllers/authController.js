const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// --- In-Memory Database ---
// This is for demonstration. Replace with a real database (e.g., MongoDB, PostgreSQL) in production.
const db = {
  users: [],
};
// --------------------------

/**
 * Finds a user by their username in the in-memory store.
 * @param {string} username - The username to search for.
 * @returns {Promise<object|null>} The user object or null if not found.
 */
const findUserByUsername = async (username) => {
  return db.users.find((user) => user.username === username) || null;
};

/**
 * Creates a new user in the in-memory store.
 * @param {string} username - The new user's username.
 * @param {string} hashedPassword - The user's hashed password.
 * @returns {Promise<object>} The newly created user object.
 */
const createUser = async (username, hashedPassword) => {
  const newUser = {
    id: db.users.length + 1,
    username,
    password: hashedPassword,
  };
  db.users.push(newUser);
  return newUser;
};

/**
 * [POST] /api/admin/register
 * (Helper route to create a user for testing the login)
 */
exports.register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const existingUser = await findUserByUsername(username);
    if (existingUser) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    // Hash the password (Subtask 2)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await createUser(username, hashedPassword);

    // Don't send the password back
    res.status(201).json({ id: user.id, username: user.username });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

/**
 * [POST] /api/admin/login
 * Handles the login request, validates credentials, and returns a JWT. (Subtask 1, 3)
 */
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Find the user
    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Validate credentials (Subtask 3)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create JWT payload
    const payload = {
      user: {
        id: user.id,
        username: user.username,
        role: 'admin', // You can add roles here
      },
    };

    // Sign and return the JWT (Subtask 3)
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '1h', // Session/token lifetime
    });

    res.status(200).json({ token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during login' });
  }
};