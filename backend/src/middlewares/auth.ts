import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { verifyToken } from "../lib/jwt.js";

type Role = "ADMIN" | "USER";
type JwtPayload = { userId: number; email: string; role?: Role; iat?: number; exp?: number };

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

export function authRequired(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || "";
  const [, token] = header.split(" ");

  if (!token) return res.status(401).json({ error: "Unauthorized", message: "Missing Bearer token" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = { id: decoded.userId, email: decoded.email, role: decoded.role || "USER" };
    return next();
  } catch (e: any) {
    const isExpired = e?.name === "TokenExpiredError";
    return res.status(401).json({ error: "Unauthorized", message: isExpired ? "Token expired" : "Invalid token" });
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const payload = verifyToken(token);
    (req as any).user = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

/**
 * Autenticação opcional (não falha sem token; só não injeta user)
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization || "";
  const [, token] = header.split(" ");
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = { id: decoded.userId, email: decoded.email, role: decoded.role || "USER" };
  } catch {
    // ignora erros e segue sem user
  }
  next();
}

/**
 * Exige uma role específica
 */
export function requireRole(role: Role) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    if ((req.user.role || "USER") !== role) {
      return res.status(403).json({ error: "Forbidden", message: `Requires role ${role}` });
    }
    next();
  };
}
