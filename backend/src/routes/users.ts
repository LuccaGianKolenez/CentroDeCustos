import { Router } from "express";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { requireAuth } from "../middlewares/auth.js";
const prisma = new PrismaClient();
const r = Router();

r.use(requireAuth);

// GET /api/users
r.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({ select:{ id:true, name:true, email:true, role:true, createdAt:true } });
  res.json(users);
});

// POST /api/users
r.post("/", async (req, res) => {
  const { name, email, password, role="USER" } = req.body ?? {};
  if (!name || !email || !password) return res.status(400).json({ message: "name, email, password obrigatórios" });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, passwordHash, role } });
  res.status(201).json({ id:user.id, name:user.name, email:user.email, role:user.role });
});

// GET /api/users/:id
r.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const user = await prisma.user.findUnique({ where: { id }, select:{ id:true, name:true, email:true, role:true, createdAt:true } });
  if (!user) return res.status(404).json({ message: "Not found" });
  res.json(user);
});

// PUT /api/users/:id
r.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { name, email, password, role } = req.body ?? {};
  const data:any = {};
  if (name) data.name = name;
  if (email) data.email = email;
  if (role) data.role = role;
  if (password) data.passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.update({ where: { id }, data, select:{ id:true, name:true, email:true, role:true } });
  res.json(user);
});

// DELETE /api/users/:id
r.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.user.delete({ where: { id } });
  res.status(204).end();
});

export default r;
