import { dbGet, dbAll, dbRun } from "../config/database.js";

function listRecords({
  type,
  category,
  date_from,
  date_to,
  page,
  limit,
  search,
}) {
  const conditions = ["is_deleted = 0"];
  const params = [];

  if (type) {
    conditions.push("type = ?");
    params.push(type);
  }
  if (category) {
    conditions.push("category = ?");
    params.push(category);
  }
  if (date_from) {
    conditions.push("date >= ?");
    params.push(date_from);
  }
  if (date_to) {
    conditions.push("date <= ?");
    params.push(date_to);
  }
  if (search) {
    conditions.push("(notes LIKE ? OR category LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  const where = `WHERE ${conditions.join(" AND ")}`;
  const offset = (page - 1) * limit;

  const total = dbGet(
    `SELECT COUNT(*) as cnt FROM financial_records ${where}`,
    params,
  ).cnt;
  const data = dbAll(
    `
    SELECT r.*, u.name as created_by_name
    FROM financial_records r
    JOIN users u ON r.created_by = u.id
    ${where}
    ORDER BY r.date DESC, r.id DESC
    LIMIT ? OFFSET ?
  `,
    [...params, limit, offset],
  );

  return { data, total, page, limit };
}

function getRecordById(id) {
  const record = dbGet(
    `
    SELECT r.*, u.name as created_by_name
    FROM financial_records r
    JOIN users u ON r.created_by = u.id
    WHERE r.id = ? AND r.is_deleted = 0
  `,
    [id],
  );
  if (!record) throw { status: 404, message: "Record not found." };
  return record;
}

function createRecord({ amount, type, category, date, notes }, userId) {
  const result = dbRun(
    `INSERT INTO financial_records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)`,
    [amount, type, category, date, notes || null, userId],
  );
  return getRecordById(result.lastInsertRowid);
}

function updateRecord(id, fields) {
  getRecordById(id); // throws 404

  const allowed = ["amount", "type", "category", "date", "notes"];
  const entries = Object.entries(fields).filter(([k]) => allowed.includes(k));
  if (entries.length === 0)
    throw { status: 400, message: "No valid fields to update." };

  const setClauses = entries.map(([k]) => `${k} = ?`).join(", ");
  const values = entries.map(([, v]) => v);

  dbRun(
    `UPDATE financial_records SET ${setClauses}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id],
  );
  return getRecordById(id);
}

function deleteRecord(id) {
  getRecordById(id); // throws 404
  dbRun(
    "UPDATE financial_records SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?",
    [id],
  );
}

export {
  listRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
};
