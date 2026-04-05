import bcrypt from "bcryptjs";
import { getDb, dbGet, dbRun, dbAll } from "./database.js";

async function seed() {
  await getDb(); // initialise DB + schema

  const users = [
    {
      name: "Admin User",
      email: "admin@finance.com",
      password: "admin123",
      role: "admin",
    },
    {
      name: "Alice Analyst",
      email: "analyst@finance.com",
      password: "analyst123",
      role: "analyst",
    },
    {
      name: "Victor Viewer",
      email: "viewer@finance.com",
      password: "viewer123",
      role: "viewer",
    },
  ];

  for (const u of users) {
    const exists = dbGet("SELECT id FROM users WHERE email = ?", [u.email]);
    if (!exists) {
      const hash = bcrypt.hashSync(u.password, 10);
      dbRun(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [u.name, u.email, hash, u.role],
      );
    }
  }

  const admin = dbGet("SELECT id FROM users WHERE email = ?", [
    "admin@finance.com",
  ]);
  if (!admin) return;

  const existing = dbGet("SELECT COUNT(*) as cnt FROM financial_records");
  if (existing.cnt > 0) {
    console.log("Records already seeded. Skipping.");
    return;
  }

  const records = [
    [5000, "income", "Salary", "2024-01-15", "January salary", admin.id],
    [1200, "expense", "Rent", "2024-01-01", "Monthly rent", admin.id],
    [200, "expense", "Utilities", "2024-01-05", "Electricity bill", admin.id],
    [3500, "income", "Freelance", "2024-02-10", "Client project", admin.id],
    [800, "expense", "Groceries", "2024-02-14", "Monthly groceries", admin.id],
    [5000, "income", "Salary", "2024-02-15", "February salary", admin.id],
    [1200, "expense", "Rent", "2024-02-01", "Monthly rent", admin.id],
    [150, "expense", "Transport", "2024-02-20", "Commuting costs", admin.id],
    [5000, "income", "Salary", "2024-03-15", "March salary", admin.id],
    [600, "expense", "Dining", "2024-03-08", "Team dinner", admin.id],
    [2000, "income", "Bonus", "2024-03-25", "Performance bonus", admin.id],
    [400, "expense", "Subscriptions", "2024-03-01", "SaaS tools", admin.id],
  ];

  for (const r of records) {
    dbRun(
      "INSERT INTO financial_records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)",
      r,
    );
  }

  console.log("\nSeed complete!");
  console.log("\nTest credentials:");
  users.forEach((u) =>
    console.log(`  ${u.role.padEnd(8)} →  ${u.email}  /  ${u.password}`),
  );
}

seed().catch(console.error);
