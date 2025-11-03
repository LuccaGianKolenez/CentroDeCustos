import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: "Not Found" });
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: "ValidationError", issues: err.flatten() });
  }
  if (err?.code === "P2025") {
    return res.status(404).json({ error: "RecordNotFound" });
  }
  const status = err.status || 500;
  res.status(status).json({ error: err.name || "ServerError", message: err.message || "Unexpected error" });
}
