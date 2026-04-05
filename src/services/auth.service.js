import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { dbGet } from "../config/database.js";
import { JWT_SECRET } from "../middleware/auth.js";

function login(email, password) {
  const user = dbGet("SELECT * FROM users WHERE email = ?", [email]);
  if (!user) throw { status: 401, message: "Invalid email or password." };
  if (user.status === "inactive")
    throw { status: 403, message: "Account is inactive." };

  const match = bcrypt.compareSync(password, user.password);
  if (!match) throw { status: 401, message: "Invalid email or password." };

  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "24h",
  });
  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}

export { login };
