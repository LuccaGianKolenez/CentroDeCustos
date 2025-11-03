export type Center = { id:number; name:string; type:"FIXO"|"VARIAVEL"; monthlyBudget:number; color:string };
export type Item = { id:number; description:string; value:number; date:string; type:"DESPESA"|"RECEITA"; centerId:number };
import type { BudgetStatus } from "../utils/status";

export type CenterSummary = {
  centerId:number; name:string; color:string; type:string;
  monthlyBudget:number; receitas:number; despesas:number; saldo:number;
  budgetPercent:number; restante:number; status: BudgetStatus; alerta90:boolean
};

export type DashboardSummary = {
  month:string;
  totals:{ receitas:number; despesas:number; saldo:number };
  health:{ value:number; class:"SAUDAVEL"|"ATENCAO"|"CRITICO" };
  projection:{ mediaSemanal:number; projecaoDespesas:number };
  centers: CenterSummary[];
  weekly: { weekStart:string; totalDespesas:number }[];
};

