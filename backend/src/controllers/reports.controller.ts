import { Request, Response, NextFunction } from "express";
import PDFDocument from "pdfkit";
import { summary } from "../services/dashboard.service.js";

export async function csvReport(req: Request, res: Response, next: NextFunction) {
  try {
    const month = (req.query.month as string) || new Date().toISOString().slice(0,7);
    const data = await summary(month);
    const rows = [["Centro","Receitas","Despesas","Saldo","% Orçamento","Status"]];
    for (const c of data.centers) {
      rows.push([c.name, c.receitas.toFixed(2), c.despesas.toFixed(2), c.saldo.toFixed(2), c.budgetPercent.toFixed(2), c.status]);
    }
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    res.setHeader("Content-Type","text/csv; charset=utf-8");
    res.setHeader("Content-Disposition",`attachment; filename="relatorio-${month}.csv"`);
    res.send(csv);
  } catch (e) { next(e); }
}

export async function pdfReport(req: Request, res: Response, next: NextFunction) {
  try {
    const month = (req.query.month as string) || new Date().toISOString().slice(0,7);
    const data = await summary(month);
    const doc = new PDFDocument({ margin: 40 });
    res.setHeader("Content-Type","application/pdf");
    res.setHeader("Content-Disposition",`inline; filename="relatorio-${month}.pdf"`);
    doc.pipe(res);
    doc.fontSize(18).text(`Relatório Financeiro — ${month}`, { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Receitas: R$ ${data.totals.receitas.toFixed(2)}`);
    doc.text(`Despesas: R$ ${data.totals.despesas.toFixed(2)}`);
    doc.text(`Saldo: R$ ${data.totals.saldo.toFixed(2)}`);
    doc.text(`Saúde: ${data.health.value.toFixed(2)}% (${data.health.class})`);
    doc.moveDown().fontSize(14).text("Centros:");
    doc.moveDown(0.5).fontSize(11);
    data.centers.forEach((c) => {
      doc.text(`• ${c.name}: Desp R$${c.despesas.toFixed(2)} | Orçamento R$${c.monthlyBudget.toFixed(2)} | ${c.budgetPercent.toFixed(1)}% | ${c.status}${c.alerta90 ? " (⚠ 90%)" : ""}`);
    });
    doc.end();
  } catch (e) { next(e); }
}
