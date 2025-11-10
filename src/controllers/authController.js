const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger'); // <-- 1. IMPORT THE LOGGER

// --- In-Memory Database ---
const db = {
  users: [],
};
// --------------------------

const findUserByUsername = async (username) => {
  return db.users.find((user) => user.username === username) || null;
};

const createUser = async (username, hashedPassword) => {
  const newUser = {
    id: db.users.length + 1,
    username,
    password: hashedPassword,
  };
  db.users.push(newUser);
  return newUser;
};

exports.register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      // 2. USE THE LOGGER FOR WARNINGS (optional but good)
      logger.warn('Registration attempt failed: Username or password missing.');
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const existingUser = await findUserByUsername(username);
    if (existingUser) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await createUser(username, hashedPassword);

    res.status(201).json({ id: user.id, username: user.username });
  } catch (error) {
    // 3. USE THE LOGGER INSTEAD OF CONSOLE.ERROR
    // This will AUTOMATICALLY sanitize the error
    logger.error(`Server error during registration: ${error.message}`, error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const user = await findUserByUsername(username);
    if (!user) {
      // 4. USE THE LOGGER TO LOG FAILED ATTEMPTS (with masked data)
      // The sanitizer will mask 'username' if it's an email
      logger.warn(`Login attempt failed for user: ${username}. User not found.`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // The sanitizer will mask 'username' if it's an email
      logger.warn(`Login attempt failed for user: ${username}. Invalid password.`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const payload = {
      user: {
        id: user.id,
        username: user.username,
        role: 'admin',
      },
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });
    
    // 5. LOG THE SUCCESSFUL LOGIN
    logger.info(`User ${user.username} (ID: ${user.id}) logged in successfully.`);

    res.status(200).json({ token });
  } catch (error) {
    // 6. USE THE LOGGER INSTEAD OF CONSOLE.ERROR
    logger.error(`Server error during login: ${error.message}`, error);
    res.status(500).json({ message: 'Server error during login' });
  }
};