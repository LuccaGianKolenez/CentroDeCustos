import { z } from "zod";

export const ItemCreateSchema = z.object({
  description: z.string().min(1),
  value: z.number().positive(),
  date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), "Invalid date"),
  type: z.enum(["DESPESA", "RECEITA"]),
  centerId: z.number().int().positive()
});

export const ItemUpdateSchema = ItemCreateSchema.partial();
