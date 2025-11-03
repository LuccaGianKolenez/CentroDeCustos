import { Router } from "express";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { sign } from "../lib/jwt.js";
import { requireAuth } from "../middlewares/auth.js";

const prisma = new PrismaClient();
const r = Router();

// POST /api/auth/register
r.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !email || !password) return res.status(400).json({ message: "name, email, password são obrigatórios" });
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ message: "E-mail já cadastrado" });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });
  const token = sign({ id: user.id, email: user.email, role: user.role });
  return res.status(201).json({ token, user: { id:user.id, name:user.name, email:user.email, role:user.role } });
});

// POST /api/auth/login
r.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ message: "email e password são obrigatórios" });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: "Credenciais inválidas" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Credenciais inválidas" });
  const token = sign({ id: user.id, email: user.email, role: user.role });
  return res.json({ token, user: { id:user.id, name:user.name, email:user.email, role:user.role } });
});

// GET /api/auth/me
r.get("/me", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const user = await prisma.user.findUnique({ where: { id: u.id }, select: { id:true, name:true, email:true, role:true, createdAt:true } });
  res.json(user);
});

export default r;
