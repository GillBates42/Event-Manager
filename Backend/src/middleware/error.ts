import { ZodError } from "zod";
import type { NextFunction, Request, Response } from "express";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: "ValidationError", details: err.issues });
  }
  console.error(err);
  return res.status(500).json({ error: "InternalServerError" });
}