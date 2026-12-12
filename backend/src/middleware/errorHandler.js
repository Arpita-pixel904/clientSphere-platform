import { ZodError } from "zod";

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation Error",
      details: err.errors.map((e) => ({ path: e.path.join("."), message: e.message })),
    });
  }

  const status = err.status || 500;
  return res.status(status).json({
    error: err.message || "Internal Server Error",
  });
}