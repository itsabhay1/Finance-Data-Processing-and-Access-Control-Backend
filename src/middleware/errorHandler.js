import { ZodError } from "zod";

//     Central error handler 

function errorHandler(err, req, res, next) {
  // Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors,
    });
  }

  // SQLite unique constraint
  if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
    return res
      .status(409)
      .json({
        success: false,
        message: "A record with that value already exists.",
      });
  }

  // Generic
  console.error("[ERROR]", err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error.",
  });
}

export default errorHandler;
