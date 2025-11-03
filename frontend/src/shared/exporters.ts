import { api } from "../api/client";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { DashboardSummary, Item } from "../types";

const fmt = (n: number) =>
  `R$ ${n.toFixed(2)}`;
const dmy = (iso: string) => {
  const [y,m,d] = iso.slice(0,10).split("-");
  return `${d}/${m}/${y}`;
};

export async function exportCSV(month: string, centerId: number|null) {
  const [summaryRes, itemsRes] = await Promise.all([
    api.get<DashboardSummary>("/api/dashboard/summary", { params: { month, centerId: centerId ?? undefined } }),
    api.get<Item[]>("/api/items", { params: { month, centerId: centerId ?? undefined } })
  ]);
  const s = summaryRes.data;
  const items = itemsRes.data;

  const centerNameById = Object.fromEntries(s.centers.map(c => [c.centerId, c.name]));
  const chosenCenter = centerId ? (centerNameById[centerId] || `ID ${centerId}`) : "Todos";

  const lines: string[] = [];
  lines.push("Centro de Custos - Exportação");
  lines.push(`Mês;${month};Centro;${chosenCenter}`);
  lines.push("");
  lines.push("Totais;Receitas;Despesas;Saldo;Saúde %;Média Sem.;Projeção Mês");
  lines.push(`;${s.totals.receitas.toFixed(2)};${s.totals.despesas.toFixed(2)};${s.totals.saldo.toFixed(2)};${s.health.value.toFixed(2)};${s.projection.mediaSemanal.toFixed(2)};${s.projection.projecaoDespesas.toFixed(2)}`);
  lines.push("");
  lines.push("Centros;Orçamento;Receitas;Despesas;Saldo;% Consumido;Restante;Status");
  for (const c of s.centers) {
    lines.push(`${c.name};${c.monthlyBudget.toFixed(2)};${c.receitas.toFixed(2)};${c.despesas.toFixed(2)};${(c.saldo).toFixed(2)};${c.budgetPercent.toFixed(2)};${c.restante.toFixed(2)};${c.status}`);
  }
  lines.push("");
  lines.push("Lançamentos;Data;Descrição;Tipo;Valor;Centro");
  for (const it of items) {
    lines.push(`;${dmy(it.date)};${sanitize(it.description)};${it.type};${it.value.toFixed(2)};${centerNameById[it.centerId] || it.centerId}`);
  }

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName("centro-de-custos", month, centerId, "csv");
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportPDF(month: string, centerId: number|null) {
  const [summaryRes, itemsRes] = await Promise.all([
    api.get<DashboardSummary>("/api/dashboard/summary", { params: { month, centerId: centerId ?? undefined } }),
    api.get<Item[]>("/api/items", { params: { month, centerId: centerId ?? undefined } })
  ]);
  const s = summaryRes.data;
  const items = itemsRes.data;

  const centerNameById = Object.fromEntries(s.centers.map(c => [c.centerId, c.name]));
  const chosenCenter = centerId ? (centerNameById[centerId] || `ID ${centerId}`) : "Todos";

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setFontSize(16);
  doc.text("Centro de Custos — Relatório", 40, 40);
  doc.setFontSize(11);
  doc.text(`Mês: ${month}${centerId ? `   •   Centro: ${chosenCenter}` : ""}`, 40, 60);

  autoTable(doc, {
    startY: 80,
    head: [["Receitas", "Despesas", "Saldo", "Saúde %", "Média Sem.", "Projeção"]],
    body: [[
      fmt(s.totals.receitas),
      fmt(s.totals.despesas),
      fmt(s.totals.saldo),
      `${s.health.value.toFixed(2)}%`,
      fmt(s.projection.mediaSemanal),
      fmt(s.projection.projecaoDespesas),
    ]],
    styles: { halign: "center" as const }
  });

  autoTable(doc, {
    margin: { top: 20 },
    head: [["Centro", "Orçamento", "Receitas", "Despesas", "Saldo", "% Cons.", "Restante", "Status"]],
    body: s.centers.map(c => [
      c.name,
      fmt(c.monthlyBudget),
      fmt(c.receitas),
      fmt(c.despesas),
      fmt(c.saldo),
      `${c.budgetPercent.toFixed(1)}%`,
      fmt(c.restante),
      statusHuman(c.status),
    ]),
    styles: { fontSize: 10 },
    columnStyles: { 0: { cellWidth: 160 } }
  });

  autoTable(doc, {
    margin: { top: 20 },
    head: [["Data", "Descrição", "Tipo", "Valor", "Centro"]],
    body: items.map(it => [
      dmy(it.date),
      it.description,
      it.type === "DESPESA" ? "Despesa" : "Receita",
      fmt(it.value),
      centerNameById[it.centerId] || it.centerId
    ]),
    styles: { fontSize: 9 },
    columnStyles: { 1: { cellWidth: 240 } }
  });

  doc.save(fileName("relatorio-centro-de-custos", month, centerId, "pdf"));
}

function fileName(base: string, month: string, centerId: number|null, ext: string) {
  const safeMonth = month.replace(/[^0-9-]/g, "");
  const center = centerId ? `_centro-${centerId}` : "";
  return `${base}_${safeMonth}${center}.${ext}`;
}

function sanitize(s: string) {
  return s.replace(/[\r\n;]+/g, " ").trim();
}

function statusHuman(s: string) {
  if (s === "DENTRO_DO_ORCAMENTO") return "Saudável";
  if (s === "PERTO_DO_LIMITE") return "Atenção";
  return "Crítico";
}
