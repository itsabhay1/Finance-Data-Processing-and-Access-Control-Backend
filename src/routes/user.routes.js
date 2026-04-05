import express from "express";
const router = express.Router();
import { authenticate, authorize } from "../middleware/auth.js";
import {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../services/user.service.js";
import {
  createUserSchema,
  updateUserSchema,
} from "../validators/user.validator.js";
import { success, paginate } from "../utils/response.js";

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management (Admin only)
 */

router.use(authenticate);

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags: [Users]
 *     summary: List all users (Admin only)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Paginated user list }
 *       403: { description: Forbidden }
 */
router.get("/", authorize("admin"), (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    paginate(res, listUsers({ page, limit }));
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get user by ID (Admin only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: User found }
 *       404: { description: User not found }
 */
router.get("/:id", authorize("admin"), (req, res, next) => {
  try {
    success(res, { user: getUserById(parseInt(req.params.id)) });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/users:
 *   post:
 *     tags: [Users]
 *     summary: Create a new user (Admin only)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:     { type: string }
 *               email:    { type: string }
 *               password: { type: string }
 *               role:     { type: string, enum: [admin, analyst, viewer] }
 *     responses:
 *       201: { description: User created }
 */
router.post("/", authorize("admin"), (req, res, next) => {
  try {
    const data = createUserSchema.parse(req.body);
    success(
      res,
      { message: "User created successfully.", user: createUser(data) },
      201,
    );
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/users/{id}:
 *   patch:
 *     tags: [Users]
 *     summary: Update a user (Admin only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:   { type: string }
 *               role:   { type: string, enum: [admin, analyst, viewer] }
 *               status: { type: string, enum: [active, inactive] }
 *     responses:
 *       200: { description: User updated }
 */
router.patch("/:id", authorize("admin"), (req, res, next) => {
  try {
    const data = updateUserSchema.parse(req.body);
    success(res, {
      message: "User updated successfully.",
      user: updateUser(parseInt(req.params.id), data),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Delete a user (Admin only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: User deleted }
 */
router.delete("/:id", authorize("admin"), (req, res, next) => {
  try {
    deleteUser(parseInt(req.params.id), req.user.id);
    success(res, { message: "User deleted successfully." });
  } catch (err) {
    next(err);
  }
});

export default router;
