import { z } from "zod";

export const CenterCreateSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["FIXO", "VARIAVEL"]),
  monthlyBudget: z.number().min(0),
  color: z.string().regex(/^#([0-9a-fA-F]{6})$/)
});

export const CenterUpdateSchema = CenterCreateSchema.partial();
