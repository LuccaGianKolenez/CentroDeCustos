import { Request, Response, NextFunction } from "express";
import * as service from "../services/centers.service.js";

export async function list(_req: Request, res: Response, next: NextFunction) {
  try { res.json(await service.listCenters()); } catch (e) { next(e); }
}
export async function get(req: Request, res: Response, next: NextFunction) {
  try { res.json(await service.getCenter(Number(req.params.id))); } catch (e) { next(e); }
}
export async function create(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json(await service.createCenter(req.body)); } catch (e) { next(e); }
}
export async function update(req: Request, res: Response, next: NextFunction) {
  try { res.json(await service.updateCenter(Number(req.params.id), req.body)); } catch (e) { next(e); }
}
export async function remove(req: Request, res: Response, next: NextFunction) {
  try { res.json(await service.deleteCenter(Number(req.params.id))); } catch (e) { next(e); }
}
