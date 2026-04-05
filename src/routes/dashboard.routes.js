import express from "express";
const router = express.Router();
import { authenticate, authorize } from "../middleware/auth.js";
import {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentActivity,
} from "../services/dashboard.service.js";
import { success } from "../utils/response.js";

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Analytics endpoints (Analyst and Admin only)
 */

router.use(authenticate, authorize("admin", "analyst"));

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get overall financial summary
 *     responses:
 *       200: { description: Financial summary }
 */
router.get("/summary", (req, res, next) => {
  try {
    success(res, { summary: getSummary() });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/dashboard/categories:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get totals grouped by category and type
 *     responses:
 *       200: { description: Category breakdown }
 */
router.get("/categories", (req, res, next) => {
  try {
    success(res, { categories: getCategoryTotals() });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/dashboard/trends/monthly:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get monthly income vs expense trends
 *     responses:
 *       200: { description: Monthly trends }
 */
router.get("/trends/monthly", (req, res, next) => {
  try {
    success(res, { trends: getMonthlyTrends() });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/dashboard/trends/weekly:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get weekly income vs expense trends
 *     responses:
 *       200: { description: Weekly trends }
 */
router.get("/trends/weekly", (req, res, next) => {
  try {
    success(res, { trends: getWeeklyTrends() });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get recent financial activity
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Recent activity }
 */
router.get("/recent", (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    success(res, { activity: getRecentActivity(limit) });
  } catch (err) {
    next(err);
  }
});

export default router;
