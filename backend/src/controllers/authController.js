const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const logger = require("../utils/logger");

const USERS_DB_PATH = path.join(__dirname, "../data/users.json");

// Load users from JSON
function loadUsers() {
  if (!fs.existsSync(USERS_DB_PATH)) {
    fs.writeFileSync(
      USERS_DB_PATH,
      JSON.stringify({ users: [] }, null, 2),
      "utf8"
    );
  }
  const db = JSON.parse(fs.readFileSync(USERS_DB_PATH, "utf8"));
  return db.users;
}

// Save users to JSON
function saveUsers(users) {
  fs.writeFileSync(
    USERS_DB_PATH,
    JSON.stringify({ users }, null, 2),
    "utf8"
  );
}

// -------------------------------------------------------------
// REGISTER
// -------------------------------------------------------------
exports.register = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: "Username and password required" });

    const users = loadUsers();
    const existing = users.find((u) => u.username === username);

    if (existing) {
      logger.warn(`Registration failed — user exists: ${username}`);
      return res.status(409).json({ message: "Username already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const newUser = {
      id: users.length + 1,
      username,
      password: hashed,
      role: "admin",
    };

    users.push(newUser);
    saveUsers(users);

    logger.info(`User registered: ${username}`);

    // 🔥 REQUIRED BY TESTS — ADD MESSAGE FIELD!
    return res.status(201).json({
      message: "Admin registered successfully",
      id: newUser.id,
      username: newUser.username,
    });

  } catch (err) {
    logger.error(`Registration error: ${err.message}`);
    return res.status(500).json({ message: "Server error during registration" });
  }
};

// -------------------------------------------------------------
// LOGIN
// -------------------------------------------------------------
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: "Username and password required" });

    const users = loadUsers();
    const user = users.find((u) => u.username === username);

    if (!user) {
      logger.warn(`Login failed — no such user: ${username}`);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      logger.warn(`Login failed — wrong password for: ${username}`);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { user: { username: user.username, role: user.role } },
      process.env.JWT_SECRET || "test-secret", // fallback for test env
      { expiresIn: "1h" }
    );

    logger.info(`User logged in: ${username}`);
    return res.status(200).json({ token });

  } catch (err) {
    logger.error(`Login error: ${err.message}`);
    return res.status(500).json({ message: "Server error during login" });
  }
};
