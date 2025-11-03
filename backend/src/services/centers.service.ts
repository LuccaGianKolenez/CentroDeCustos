import { prisma } from "../repositories/prisma.js";
import { CenterCreateSchema, CenterUpdateSchema } from "../schemas/center.schema.js";

export async function listCenters() {
  return prisma.center.findMany({ orderBy: { id: "asc" } });
}
export async function getCenter(id: number) {
  return prisma.center.findUniqueOrThrow({ where: { id } });
}
export async function createCenter(data: unknown) {
  const parsed = CenterCreateSchema.parse(data);
  return prisma.center.create({ data: parsed });
}
export async function updateCenter(id: number, data: unknown) {
  const parsed = CenterUpdateSchema.parse(data);
  return prisma.center.update({ where: { id }, data: parsed });
}
export async function deleteCenter(id: number) {
  await prisma.center.delete({ where: { id } });
  return { ok: true };
}
