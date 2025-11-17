const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  // Expecting: Authorization: Bearer <token>
  const authHeader = req.header("Authorization");

  if (!authHeader) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res
      .status(401)
      .json({ message: "Token is malformed, authorization denied" });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach decoded user payload to request
    req.user = decoded.user;

    return next();
  } catch {
    return res.status(401).json({ message: "Token is not valid" });
  }
};
