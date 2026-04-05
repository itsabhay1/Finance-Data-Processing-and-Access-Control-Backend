import { dbGet, dbAll } from "../config/database.js";

function getSummary() {
  const t = dbGet(`
    SELECT
      SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS total_income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expenses,
      COUNT(*) AS total_records
    FROM financial_records WHERE is_deleted = 0
  `);
  return {
    total_income: t.total_income || 0,
    total_expenses: t.total_expenses || 0,
    net_balance: (t.total_income || 0) - (t.total_expenses || 0),
    total_records: t.total_records || 0,
  };
}

function getCategoryTotals() {
  return dbAll(`
    SELECT category, type, SUM(amount) AS total, COUNT(*) AS count
    FROM financial_records WHERE is_deleted = 0
    GROUP BY category, type ORDER BY total DESC
  `);
}

function getMonthlyTrends() {
  return dbAll(`
    SELECT
      strftime('%Y-%m', date) AS month,
      SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses,
      SUM(CASE WHEN type = 'income'  THEN amount ELSE -amount END) AS net
    FROM financial_records WHERE is_deleted = 0
    GROUP BY month ORDER BY month ASC
  `);
}

function getWeeklyTrends() {
  return dbAll(`
    SELECT
      strftime('%Y-W%W', date) AS week,
      SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses
    FROM financial_records WHERE is_deleted = 0
    GROUP BY week ORDER BY week ASC
  `);
}

function getRecentActivity(limit = 10) {
  return dbAll(
    `
    SELECT r.id, r.amount, r.type, r.category, r.date, r.notes, u.name AS created_by_name
    FROM financial_records r
    JOIN users u ON r.created_by = u.id
    WHERE r.is_deleted = 0
    ORDER BY r.created_at DESC LIMIT ?
  `,
    [limit],
  );
}

export {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentActivity,
};
