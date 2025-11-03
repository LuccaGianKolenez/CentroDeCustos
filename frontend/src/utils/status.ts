export type BudgetStatus =
  | "DENTRO_DO_ORCAMENTO"
  | "PERTO_DO_LIMITE"
  | "ESTOUROU_ORCAMENTO";

export const statusBadge: Record<BudgetStatus, string> = {
  DENTRO_DO_ORCAMENTO: "badge success",
  PERTO_DO_LIMITE: "badge warn",
  ESTOUROU_ORCAMENTO: "badge danger",
};

export const statusLabel: Record<BudgetStatus, string> = {
  DENTRO_DO_ORCAMENTO: "Saudável",
  PERTO_DO_LIMITE: "Atenção",
  ESTOUROU_ORCAMENTO: "Crítico",
};