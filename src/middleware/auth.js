import jwt from "jsonwebtoken";
import { dbGet } from "../config/database.js";

const JWT_SECRET = process.env.JWT_SECRET;

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({
        success: false,
        message: "Authentication required. Provide a Bearer token.",
      });
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = dbGet(
      "SELECT id, name, email, role, status FROM users WHERE id = ?",
      [payload.userId],
    );

    if (!user)
      return res
        .status(401)
        .json({ success: false, message: "User no longer exists." });
    if (user.status === "inactive")
      return res
        .status(403)
        .json({ success: false, message: "Account is inactive." });

    req.user = user;
    next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token." });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user)
      return res
        .status(401)
        .json({ success: false, message: "Not authenticated." });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${roles.join(", ")}. Your role: ${req.user.role}.`,
      });
    }
    next();
  };
}

export { authenticate, authorize, JWT_SECRET };
