export type BudgetStatus = "DENTRO_DO_ORCAMENTO" | "PERTO_DO_LIMITE" | "ESTOUROU_ORCAMENTO";

export function statusFrom(percent: number): BudgetStatus {
  if (percent >= 100) return "ESTOUROU_ORCAMENTO";
  if (percent >= 90) return "PERTO_DO_LIMITE";
  return "DENTRO_DO_ORCAMENTO";
}
