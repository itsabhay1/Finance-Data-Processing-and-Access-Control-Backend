import bcrypt from "bcryptjs";
import { dbGet, dbAll, dbRun } from "../config/database.js";

const SAFE_FIELDS = "id, name, email, role, status, created_at, updated_at";

function listUsers({ page = 1, limit = 20 } = {}) {
  const offset = (page - 1) * limit;
  const total = dbGet("SELECT COUNT(*) as cnt FROM users").cnt;
  const data = dbAll(`SELECT ${SAFE_FIELDS} FROM users LIMIT ? OFFSET ?`, [
    limit,
    offset,
  ]);
  return { data, total, page, limit };
}

function getUserById(id) {
  const user = dbGet(`SELECT ${SAFE_FIELDS} FROM users WHERE id = ?`, [id]);
  if (!user) throw { status: 404, message: "User not found." };
  return user;
}

function createUser({ name, email, password, role }) {
  const hash = bcrypt.hashSync(password, 10);
  const result = dbRun(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    [name, email, hash, role],
  );
  return getUserById(result.lastInsertRowid);
}

function updateUser(id, fields) {
  getUserById(id); // throws 404 if not found

  const allowed = ["name", "role", "status"];
  const entries = Object.entries(fields).filter(([k]) => allowed.includes(k));
  if (entries.length === 0)
    throw { status: 400, message: "No valid fields to update." };

  const setClauses = entries.map(([k]) => `${k} = ?`).join(", ");
  const values = entries.map(([, v]) => v);

  dbRun(
    `UPDATE users SET ${setClauses}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id],
  );
  return getUserById(id);
}

function deleteUser(id, requesterId) {
  if (id === requesterId)
    throw { status: 400, message: "You cannot delete your own account." };
  getUserById(id);
  dbRun("DELETE FROM users WHERE id = ?", [id]);
}

export { listUsers, getUserById, createUser, updateUser, deleteUser };
