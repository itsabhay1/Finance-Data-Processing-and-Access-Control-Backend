import { z } from "zod";

const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "analyst", "viewer"]).default("viewer"),
});

const updateUserSchema = z
  .object({
    name: z.string().min(2).optional(),
    role: z.enum(["admin", "analyst", "viewer"]).optional(),
    status: z.enum(["active", "inactive"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export { createUserSchema, updateUserSchema };
