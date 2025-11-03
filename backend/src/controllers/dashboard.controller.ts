import { Request, Response, NextFunction } from "express";
import * as service from "../services/dashboard.service";

export async function summary(req: Request, res: Response, next: NextFunction) {
  try {
    const { month, centerId } = req.query as { month?: string; centerId?: string };
    const data = await service.buildSummary({ month, centerId });
    res.json(data);
  } catch (e) {
    next(e);
  }
}
