import { prisma } from "../repositories/prisma.js";
import { monthRange } from "../utils/dates.js";

type Q = { month?: string; centerId?: string };

type HealthClass = "SAUDAVEL" | "ATENCAO" | "CRITICO";
function classifyHealth(pct: number): HealthClass {
  if (pct >= 30) return "SAUDAVEL";
  if (pct >= 10) return "ATENCAO";
  return "CRITICO";
}

export async function summary(month: string) {
  const { start, end } = monthRange(month);
  const centers = await prisma.center.findMany({ orderBy: { id: "asc" } });

  let grandReceitas = 0;
  let grandDespesas = 0;

  const byCenter: any[] = [];
  const weekly: Record<string, number> = {};

  for (const c of centers) {
    const items = await prisma.item.findMany({
      where: { centerId: c.id, date: { gte: start, lt: end } }
    });

    let receitas = 0;
    let despesas = 0;

    for (const it of items) {
      if (it.type === "RECEITA") receitas += it.value;
      else despesas += it.value;

      if (it.type === "DESPESA") {
        const wk = weekStartISO(new Date(it.date));
        weekly[wk] = (weekly[wk] || 0) + it.value;
      }
    }

    const saldo = receitas - despesas;
    const percent = c.monthlyBudget > 0 ? (despesas / c.monthlyBudget) * 100 : 0;
    const restante = Math.max(0, c.monthlyBudget - despesas);
    const status =
      percent > 100 ? "ESTOUROU_ORCAMENTO" :
      percent >= 90 ? "PERTO_DO_LIMITE" : "DENTRO_DO_ORCAMENTO";

    grandReceitas += receitas;
    grandDespesas += despesas;

    byCenter.push({
      centerId: c.id,
      name: c.name,
      color: c.color,
      type: c.type,
      monthlyBudget: c.monthlyBudget,
      receitas: Number(receitas.toFixed(2)),
      despesas: Number(despesas.toFixed(2)),
      saldo: Number(saldo.toFixed(2)),
      budgetPercent: Number(percent.toFixed(2)),
      restante: Number(restante.toFixed(2)),
      status,
      alerta90: percent >= 90
    });
  }

  const healthValue = grandReceitas > 0 ? ((grandReceitas - grandDespesas) / grandReceitas) * 100 : 0;
  const healthClass = classifyHealth(healthValue);

  const weeks = Object.entries(weekly)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, totalDespesas]) => ({ weekStart, totalDespesas }));

  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const diasNoMes = new Date(y, m, 0).getDate();
  const weeksCalendar = Math.ceil(diasNoMes / 7);
  const observedWeeks = weeks.length || 1;
  const mediaSemanal = grandDespesas / observedWeeks;
  const projecaoDespesas = mediaSemanal * weeksCalendar;

  return {
    month,
    totals: {
      receitas: Number(grandReceitas.toFixed(2)),
      despesas: Number(grandDespesas.toFixed(2)),
      saldo: Number((grandReceitas - grandDespesas).toFixed(2))
    },
    health: { value: Number(healthValue.toFixed(2)), class: healthClass },
    projection: { mediaSemanal: Number(mediaSemanal.toFixed(2)), projecaoDespesas: Number(projecaoDespesas.toFixed(2)) },
    centers: byCenter,
    weekly: weeks
  };
}

export async function buildSummary({ month, centerId }: Q) {
  const ym = month ?? `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const { start, end } = monthRange(ym);
  const whereBase: any = { date: { gte: start, lt: end } };
  if (centerId) whereBase.centerId = Number(centerId);

  const items = await prisma.item.findMany({ where: whereBase });

  const receitas = items.filter(i => i.type === "RECEITA").reduce((a, b) => a + b.value, 0);
  const despesas = items.filter(i => i.type === "DESPESA").reduce((a, b) => a + b.value, 0);
  const saldo = receitas - despesas;
  const healthValue = receitas > 0 ? ((receitas - despesas) / receitas) * 100 : 0;
  const healthClass = classifyHealth(healthValue);

  const centersList = await prisma.center.findMany({
    where: centerId ? { id: Number(centerId) } : undefined,
    orderBy: { id: "asc" }
  });

  const sums = await prisma.item.groupBy({
    by: ["centerId", "type"],
    _sum: { value: true },
    where: whereBase
  });
  const sumMap = new Map<string, number>();
  for (const s of sums) sumMap.set(`${s.centerId}:${s.type}`, s._sum.value ?? 0);

  const centers = centersList.map(c => {
    const r = sumMap.get(`${c.id}:RECEITA`) ?? 0;
    const d = sumMap.get(`${c.id}:DESPESA`) ?? 0;
    const pct = c.monthlyBudget > 0 ? (d / c.monthlyBudget) * 100 : 0;
    const spentPct = c.monthlyBudget > 0 ? (d / c.monthlyBudget) * 100 : 0; // % gasto
    const restante = c.monthlyBudget - d;
    const remainingPct = c.monthlyBudget > 0 ? (restante / c.monthlyBudget) * 100 : 0; // % restante

    const status =
      remainingPct >= 30 ? "DENTRO_DO_ORCAMENTO" :
      remainingPct >= 10 ? "PERTO_DO_LIMITE" :
      "ESTOUROU_ORCAMENTO";

    return {
      centerId: c.id,
      name: c.name,
      color: c.color,
      type: c.type,
      monthlyBudget: c.monthlyBudget,
      receitas: Number(r.toFixed(2)),
      despesas: Number(d.toFixed(2)),
      saldo: Number((r - d).toFixed(2)),
      budgetPercent: Number(spentPct.toFixed(2)),
      restante: Number(restante.toFixed(2)),
      status,
      alerta90: pct >= 90
    };
  });

  const byWeek = new Map<string, number>();
  for (const it of items) {
    if (it.type !== "DESPESA") continue;
    const wk = weekStartISO(new Date(it.date));
    byWeek.set(wk, (byWeek.get(wk) ?? 0) + it.value);
  }
  const weekly = [...byWeek.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([weekStart, totalDespesas]) => ({ weekStart, totalDespesas }));

  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7));
  const diasNoMes = new Date(y, m, 0).getDate();
  const weeksCalendar = Math.ceil(diasNoMes / 7);
  const observedWeeks = weekly.length || 1;
  const mediaSemanal = despesas / observedWeeks;
  const projecaoDespesas = mediaSemanal * weeksCalendar;

  return {
    month: ym,
    totals: { receitas: Number(receitas.toFixed(2)), despesas: Number(despesas.toFixed(2)), saldo: Number(saldo.toFixed(2)) },
    health: { value: Number(healthValue.toFixed(2)), class: healthClass },
    projection: { mediaSemanal: Number(mediaSemanal.toFixed(2)), projecaoDespesas: Number(projecaoDespesas.toFixed(2)) },
    centers,
    weekly
  };
}

function weekStartISO(date: Date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  if (day !== 1) d.setUTCDate(d.getUTCDate() - (day - 1));
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}
