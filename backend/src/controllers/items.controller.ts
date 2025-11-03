import { Request, Response, NextFunction } from "express";
import * as service from "../services/items.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await service.listItems({ month: req.query.month as string | undefined, centerId: req.query.centerId as string | undefined }));
  } catch (e) { next(e); }
}

export async function get(req: Request, res: Response, next: NextFunction) {
  try { res.json(await service.getItem(Number(req.params.id))); }
  catch (e) { next(e); }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const out = await service.createItem(req.body);
    res.status(201).json(out);
  } catch (e) { next(e); }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try { res.json(await service.updateItem(Number(req.params.id), req.body)); }
  catch (e) { next(e); }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try { res.json(await service.deleteItem(Number(req.params.id))); }
  catch (e) { next(e); }
}
