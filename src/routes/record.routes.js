import express from "express";
const router = express.Router();
import { authenticate, authorize } from "../middleware/auth.js";
import {
  listRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
} from "../services/record.service.js";
import {
  createRecordSchema,
  updateRecordSchema,
  filterRecordSchema,
} from "../validators/record.validator.js";
import { success, paginate } from "../utils/response.js";

/**
 * @swagger
 * tags:
 *   name: Records
 *   description: Financial records management
 */

router.use(authenticate);

/**
 * @swagger
 * /api/records:
 *   get:
 *     tags: [Records]
 *     summary: List financial records with optional filters (all roles)
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: date_from
 *         schema: { type: string, example: "2024-01-01" }
 *       - in: query
 *         name: date_to
 *         schema: { type: string, example: "2024-12-31" }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Paginated records }
 */
router.get("/", (req, res, next) => {
  try {
    const filters = filterRecordSchema.parse(req.query);
    paginate(res, listRecords(filters));
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/records/{id}:
 *   get:
 *     tags: [Records]
 *     summary: Get a single record by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Record found }
 *       404: { description: Record not found }
 */
router.get("/:id", (req, res, next) => {
  try {
    success(res, { record: getRecordById(parseInt(req.params.id)) });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/records:
 *   post:
 *     tags: [Records]
 *     summary: Create a financial record (Analyst, Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, date]
 *             properties:
 *               amount:   { type: number, example: 1500 }
 *               type:     { type: string, enum: [income, expense] }
 *               category: { type: string, example: "Salary" }
 *               date:     { type: string, example: "2024-03-01" }
 *               notes:    { type: string }
 *     responses:
 *       201: { description: Record created }
 *       403: { description: "Forbidden — Viewer cannot create records" }
 */
router.post("/", authorize("admin", "analyst"), (req, res, next) => {
  try {
    const data = createRecordSchema.parse(req.body);
    success(
      res,
      {
        message: "Record created successfully.",
        record: createRecord(data, req.user.id),
      },
      201,
    );
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/records/{id}:
 *   patch:
 *     tags: [Records]
 *     summary: Update a financial record (Admin only)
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
 *               amount:   { type: number }
 *               type:     { type: string, enum: [income, expense] }
 *               category: { type: string }
 *               date:     { type: string }
 *               notes:    { type: string }
 *     responses:
 *       200: { description: Record updated }
 */
router.patch("/:id", authorize("admin"), (req, res, next) => {
  try {
    const data = updateRecordSchema.parse(req.body);
    success(res, {
      message: "Record updated successfully.",
      record: updateRecord(parseInt(req.params.id), data),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/records/{id}:
 *   delete:
 *     tags: [Records]
 *     summary: Soft-delete a financial record (Admin only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Record soft-deleted }
 */
router.delete("/:id", authorize("admin"), (req, res, next) => {
  try {
    deleteRecord(parseInt(req.params.id));
    success(res, { message: "Record deleted successfully." });
  } catch (err) {
    next(err);
  }
});

export default router;
