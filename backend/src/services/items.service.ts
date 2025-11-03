import { prisma } from "../repositories/prisma";
import { ItemCreateSchema, ItemUpdateSchema } from "../schemas/item.schema";
import { monthRange } from "../utils/dates";

export async function listItems(query: { month?: string; centerId?: string }) {
  const where: any = {};
  if (query.centerId) where.centerId = Number(query.centerId);
  if (query.month) {
    const { start, end } = monthRange(query.month); // end = 1º dia do mês seguinte
    where.date = { gte: start, lt: end };           // <--- fim EXCLUSIVO
  }
  return prisma.item.findMany({ where, orderBy: { date: "desc" } });
}

export async function getItem(id: number) {
  return prisma.item.findUniqueOrThrow({ where: { id } });
}

export async function createItem(data: unknown) {
  const parsed = ItemCreateSchema.parse(data);
  const when = new Date(parsed.date);

  if (parsed.type === "DESPESA") {
    const now = new Date();
    if (when.getTime() > now.getTime()) {
      const err: any = new Error("Não é permitido registrar despesa em data futura.");
      err.status = 400;
      throw err;
    }
  }

  const created = await prisma.item.create({ data: { ...parsed, date: when } });

  // Estouro de orçamento no mês do lançamento
  let overBudgetPercent: number | null = null;
  if (parsed.type === "DESPESA") {
    const ym = `${when.getUTCFullYear()}-${String(when.getUTCMonth() + 1).padStart(2, "0")}`;
    const { start, end } = monthRange(ym);
    const center = await prisma.center.findUniqueOrThrow({ where: { id: parsed.centerId } });
    const agg = await prisma.item.aggregate({
      _sum: { value: true },
      where: { centerId: center.id, type: "DESPESA", date: { gte: start, lt: end } } // <---
    });
    const spent = agg._sum.value || 0;
    const pct = center.monthlyBudget > 0 ? (spent / center.monthlyBudget) * 100 : 0;
    if (pct > 100) overBudgetPercent = Number(pct.toFixed(2));
  }

  return { created, overBudgetPercent };
}

export async function updateItem(id: number, data: unknown) {
  const parsed = ItemUpdateSchema.parse(data);
  if (parsed.date && parsed.type === "DESPESA") {
    const when = new Date(parsed.date);
    if (when.getTime() > Date.now()) {
      const err: any = new Error("Não é permitido registrar despesa em data futura.");
      err.status = 400;
      throw err;
    }
  }
  const payload: any = { ...parsed };
  if (parsed.date) payload.date = new Date(parsed.date);
  return prisma.item.update({ where: { id }, data: payload });
}

export async function deleteItem(id: number) {
  await prisma.item.delete({ where: { id } });
  return { ok: true };
}
