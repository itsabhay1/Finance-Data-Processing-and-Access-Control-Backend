import express from "express";
const router = express.Router();
import { login } from "../services/auth.service.js";
import { loginSchema } from "../validators/auth.validator.js";
import { authenticate } from "../middleware/auth.js";
import { success } from "../utils/response.js";

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and receive a JWT token
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, example: "admin@finance.com" }
 *               password: { type: string, example: "admin123" }
 *     responses:
 *       200: { description: "Login successful, returns token" }
 *       401: { description: "Invalid credentials" }
 */
router.post("/login", (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = login(email, password);
    success(res, { message: "Login successful.", ...result });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get the currently authenticated user
 *     responses:
 *       200: { description: "Current user info" }
 *       401: { description: "Not authenticated" }
 */
router.get("/me", authenticate, (req, res) => {
  success(res, { user: req.user });
});

export default router;
