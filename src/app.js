import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";
import { getDb } from "./config/database.js";
import errorHandler from "./middleware/errorHandler.js";
import "dotenv/config";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import recordRoutes from "./routes/record.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Core Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Health Check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Finance API is running.",
    timestamp: new Date().toISOString(),
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found.`,
  });
});

// Global Error Handle
app.use(errorHandler);

// Bootstrap
async function bootstrap() {
  await getDb();
  app.listen(PORT, () => {
    console.log(`\nFinance API running at http://localhost:${PORT}`);
    console.log(`Swagger Docs:   http://localhost:${PORT}/api-docs`);
    console.log(`Health Check:  http://localhost:${PORT}/health\n`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start:", err);
  process.exit(1);
});

export default app;
