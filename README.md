# Finance Data Processing and Access Control Backend

A clean, well-structured REST API backend for a finance dashboard system built with **Node.js**, **Express**, and **SQLite**.

---

## Tech Stack

| Layer          | Technology                         |
|----------------|------------------------------------|
| Runtime        | Node.js (v18+)                     |
| Framework      | Express.js                         |
| Database       | SQLite via `sql.js` (pure JS)      |
| Authentication | JWT (JSON Web Tokens)              |
| Validation     | Zod                                |
| API Docs       | Swagger UI (`/api-docs`), Postman  |

---

## Project Structure

```
finance-backend/
├── src/
│   ├── app.js                    # Entry point, middleware, route registration
│   ├── config/
│   │   ├── database.js           # SQLite setup, schema init
│   │   ├── seed.js               # Demo data seeder
│   │   └── swagger.js            # Swagger/OpenAPI config
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication + role-based authorization
│   │   └── errorHandler.js       # Central error handler
│   ├── routes/
│   │   ├── auth.routes.js        # POST /api/auth/login, GET /api/auth/me
│   │   ├── user.routes.js        # CRUD /api/users (Admin only)
│   │   ├── record.routes.js      # CRUD /api/records (role-gated)
│   │   └── dashboard.routes.js   # GET /api/dashboard/* (Analyst + Admin)
│   ├── services/
│   │   ├── auth.service.js       # Login logic, token generation
│   │   ├── user.service.js       # User business logic
│   │   ├── record.service.js     # Financial record business logic
│   │   └── dashboard.service.js  # Aggregation and analytics queries
│   ├── validators/
│   │   ├── auth.validator.js     # Login input schema
│   │   ├── user.validator.js     # Create/update user schemas
│   │   └── record.validator.js   # Create/update/filter record schemas
│   └── utils/
│       └── response.js           # Consistent JSON response helpers
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/itsabhay1/Finance-Data-Processing-and-Access-Control-Backend.git
cd Finance-Data-Processing-and-Access-Control-Backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env if needed (optional — defaults work for local dev)
```

`.env` variables:

```env
PORT=3000
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=24h
```

### 3. Seed the Database

```bash
npm run seed
```

This creates `database.sqlite` and inserts three demo users plus sample financial records.

**Demo credentials:**

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@finance.com      | admin123    |
| Analyst | analyst@finance.com    | analyst123  |
| Viewer  | viewer@finance.com     | viewer123   |

### 4. Start the Server

```bash
npm start        # production
npm run dev      # development (auto-reload with nodemon)
```

- Server runs at: `http://localhost:3000`
- Swagger Docs at: `http://localhost:3000/api-docs`

---

## Postman Collection live link
👉 [Postman Collection Link](https://documenter.getpostman.com/view/39478794/2sBXiqE8qv)

---

## API Reference

### Authentication

All protected routes require a `Bearer` token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

#### `POST /api/auth/login`

Login and receive a JWT token.

**Request:**
```json
{ "email": "admin@finance.com", "password": "admin123" }
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": 1, "name": "Admin User", "email": "admin@finance.com", "role": "admin" }
}
```

#### `GET /api/auth/me`
Returns the currently authenticated user's profile.

---

### Users — Admin Only

| Method | Endpoint         | Description         |
|--------|------------------|---------------------|
| GET    | /api/users       | List all users      |
| GET    | /api/users/:id   | Get user by ID      |
| POST   | /api/users       | Create a user       |
| PATCH  | /api/users/:id   | Update user         |
| DELETE | /api/users/:id   | Delete user         |

**Create User Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "securepass",
  "role": "analyst"
}
```

**Update User Body** (all fields optional):
```json
{ "role": "viewer", "status": "inactive" }
```

**Query params for GET /api/users:**
- `page` (default: 1)
- `limit` (default: 20)

---

### Financial Records

| Method | Endpoint          | Roles Allowed            | Description                    |
|--------|-------------------|--------------------------|--------------------------------|
| GET    | /api/records      | Viewer, Analyst, Admin   | List records with filters      |
| GET    | /api/records/:id  | Viewer, Analyst, Admin   | Get single record              |
| POST   | /api/records      | Analyst, Admin           | Create a record                |
| PATCH  | /api/records/:id  | Admin                    | Update a record                |
| DELETE | /api/records/:id  | Admin                    | Soft-delete a record           |

**Create Record Body:**
```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2024-03-15",
  "notes": "March salary payment"
}
```

**Filter Query Params for GET /api/records:**

| Param     | Type   | Example            | Description                      |
|-----------|--------|--------------------|----------------------------------|
| type      | string | `income`           | Filter by income or expense      |
| category  | string | `Salary`           | Filter by category               |
| date_from | string | `2024-01-01`       | Start date (YYYY-MM-DD)          |
| date_to   | string | `2024-03-31`       | End date (YYYY-MM-DD)            |
| search    | string | `rent`             | Search in notes and category     |
| page      | number | `1`                | Page number                      |
| limit     | number | `20`               | Records per page (max 100)       |

**Example:** `/api/records?type=expense&date_from=2024-01-01&date_to=2024-03-31&page=1&limit=10`

---

### Dashboard — Analyst and Admin Only

| Method | Endpoint                        | Description                          |
|--------|---------------------------------|--------------------------------------|
| GET    | /api/dashboard/summary          | Total income, expenses, net balance  |
| GET    | /api/dashboard/categories       | Totals grouped by category + type    |
| GET    | /api/dashboard/trends/monthly   | Monthly income vs expense trends     |
| GET    | /api/dashboard/trends/weekly    | Weekly income vs expense trends      |
| GET    | /api/dashboard/recent           | Recent financial activity            |

**GET /api/dashboard/summary Response:**
```json
{
  "success": true,
  "summary": {
    "total_income": 20500,
    "total_expenses": 4550,
    "net_balance": 15950,
    "total_records": 12
  }
}
```

**GET /api/dashboard/trends/monthly Response:**
```json
{
  "success": true,
  "trends": [
    { "month": "2024-01", "income": 5000, "expenses": 1400, "net": 3600 },
    { "month": "2024-02", "income": 8500, "expenses": 2150, "net": 6350 }
  ]
}
```

---

## Role Permission Matrix

| Action                            | Viewer | Analyst | Admin |
|-----------------------------------|--------|---------|-------|
| Login                             | ✅     | ✅      | ✅    |
| View own profile (`/auth/me`)     | ✅     | ✅      | ✅    |
| View records                      | ✅     | ✅      | ✅    |
| View dashboard / analytics        | ❌     | ✅      | ✅    |
| Create records                    | ❌     | ✅      | ✅    |
| Update records                    | ❌     | ❌      | ✅    |
| Delete records (soft)             | ❌     | ❌      | ✅    |
| Manage users (CRUD)               | ❌     | ❌      | ✅    |

---

## Data Models

### `users`

| Column     | Type    | Notes                                  |
|------------|---------|----------------------------------------|
| id         | INTEGER | Primary key, auto-increment            |
| name       | TEXT    | Required                               |
| email      | TEXT    | Unique                                 |
| password   | TEXT    | Bcrypt hashed                          |
| role       | TEXT    | `admin` / `analyst` / `viewer`         |
| status     | TEXT    | `active` / `inactive`                  |
| created_at | TEXT    | ISO datetime                           |
| updated_at | TEXT    | ISO datetime                           |

### `financial_records`

| Column     | Type    | Notes                                  |
|------------|---------|----------------------------------------|
| id         | INTEGER | Primary key, auto-increment            |
| amount     | REAL    | Must be positive                       |
| type       | TEXT    | `income` / `expense`                   |
| category   | TEXT    | Free-form category label               |
| date       | TEXT    | YYYY-MM-DD format                      |
| notes      | TEXT    | Optional description                   |
| created_by | INTEGER | FK → users.id                          |
| is_deleted | INTEGER | 0 = active, 1 = soft-deleted           |
| created_at | TEXT    | ISO datetime                           |
| updated_at | TEXT    | ISO datetime                           |

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "error message."
}
```

Validation errors include a detailed `errors` array:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "amount", "message": "Amount must be positive." },
    { "field": "date",   "message": "Date must be in YYYY-MM-DD format." }
  ]
}
```

**HTTP Status Codes Used:**

| Code | Meaning                                  |
|------|------------------------------------------|
| 200  | Success                                  |
| 201  | Resource created                         |
| 400  | Bad request / validation failure         |
| 401  | Not authenticated (missing/invalid token)|
| 403  | Forbidden (insufficient role)            |
| 404  | Resource not found                       |
| 409  | Conflict (e.g. duplicate email)          |
| 500  | Internal server error                    |

---

## Design Decisions and Assumptions

### Architecture: Route → Service → Database
Routes handle HTTP concerns (parsing, responding). Services contain all business logic and database queries. This separation makes the codebase easy to test and extend.

### SQLite as the Database
SQLite was chosen for its zero-configuration setup and broad compatibility. The database driver used is `sql.js` — a pure JavaScript port of SQLite that requires no native compilation, making it work out of the box on Windows, Mac, and Linux without any build tools. The schema uses proper foreign keys, indexes on frequently-filtered columns (`type`, `category`, `date`), and CHECK constraints for data integrity. The `database.js` layer exposes thin `dbGet`, `dbAll`, and `dbRun` helpers, keeping all services database-agnostic and easy to swap to PostgreSQL or MySQL if needed.

### Soft Delete
Records are never hard-deleted. Setting `is_deleted = 1` preserves audit history while hiding deleted records from all queries. This is a common pattern in financial systems where data traceability matters.

### JWT Authentication
Tokens expire after 24 hours. The `authenticate` middleware validates the token and re-fetches the user from the database on every request, so deactivated accounts are blocked immediately without waiting for token expiry.

### Role Hierarchy
Three roles were defined as suggested: `viewer` (read-only), `analyst` (read + create), `admin` (full access). The `authorize()` middleware is variadic — `authorize("admin", "analyst")` — making it easy to adjust permissions per route without changing business logic.

### Pagination
All list endpoints return paginated responses with `total`, `page`, `limit`, and `totalPages` metadata, making frontend integration straightforward.

### Input Validation with Zod
All request bodies and query parameters are validated with Zod schemas before reaching the service layer. Zod errors are caught by the central error handler and formatted into a consistent, developer-friendly structure.

---

## Optional Features Implemented

- [x] JWT Authentication
- [x] Pagination on all list endpoints
- [x] Search support on records (notes + category)
- [x] Soft delete for financial records
- [x] Swagger/OpenAPI documentation at `/api-docs`
- [x] Seed script with realistic demo data

---

## Running in Production

1. Set a strong `JWT_SECRET` in your `.env`
2. Use a process manager like `pm2`: `pm2 start src/app.js --name finance-api`
3. Place behind a reverse proxy (nginx/caddy) for HTTPS
4. For higher scale, migrate from SQLite to PostgreSQL by replacing `sql.js` with the `pg` driver and adjusting the query helpers in `src/config/database.js`