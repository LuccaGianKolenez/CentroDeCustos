import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useFilters } from "../store/filters";
import type { DashboardSummary } from "../types";
import {
  PieChart, Pie, Cell, Tooltip,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  ComposedChart, Bar, Line, ReferenceLine, Legend
} from "recharts";
import { statusBadge, statusLabel } from "../utils/status";

function toISO(d: Date) { return d.toISOString().slice(0, 10); }
function ddmm(iso: string) { const [y, m, d] = iso.split("-"); return `${d}/${m}`; }
function firstDay(month: string) { const [y, m] = month.split("-").map(Number); return new Date(Date.UTC(y, m - 1, 1)); }
function nextMonth(d: Date) { return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)); }
function mondayOfWeek(d: Date) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() - (day - 1));
  x.setUTCHours(0, 0, 0, 0);
  return x;
}
function addDays(d: Date, days: number) { const x = new Date(d); x.setUTCDate(x.getUTCDate() + days); return x; }
function buildWeekStarts(month: string) {
  const start = firstDay(month);
  const end = nextMonth(start);
  let cursor = mondayOfWeek(start);
  const out: string[] = [];
  while (cursor < end) { out.push(toISO(cursor)); cursor = addDays(cursor, 7); }
  return out;
}

export default function Dashboard() {
  const { month, centerId } = useFilters();
  const [data, setData] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    api.get("/api/dashboard/summary", { params: { month, centerId: centerId ?? undefined } })
      .then(r => setData(r.data));
  }, [month, centerId]);

  if (!data) return <div className="card">Carregando...</div>;

  const pieData = data.centers.map(c => ({ name: c.name, value: c.despesas, color: c.color }));
  const weeks = buildWeekStarts(data.month);
  const map = Object.fromEntries(data.weekly.map(w => [w.weekStart, w.totalDespesas as number]));
  let run = 0;
  const weeklySeries = weeks.map(ws => {
    const total = map[ws] ?? 0;
    run += total;
    return { weekStart: ws, label: ddmm(ws), total, acumulado: run };
  });

  const healthBadge =
    data.health.class === "SAUDAVEL" ? "badge success" :
    data.health.class === "ATENCAO" ? "badge warn" : "badge danger";

  return (
    <div className="grid">
      <div className="card kpi">
        <h3>Totais ({data.month})</h3>
        <div className="kpis">
          <div><span>Receitas</span><strong>R$ {data.totals.receitas.toFixed(2)}</strong></div>
          <div><span>Despesas</span><strong>R$ {data.totals.despesas.toFixed(2)}</strong></div>
          <div><span>Saldo</span><strong>R$ {data.totals.saldo.toFixed(2)}</strong></div>
          <div><span>Saúde</span><strong className={healthBadge}>{data.health.value.toFixed(2)}%</strong></div>
        </div>
        <div className="kpis">
          <div><span>Média semanal</span><strong>R$ {data.projection.mediaSemanal.toFixed(2)}</strong></div>
          <div><span>Projeção do mês</span><strong>R$ {data.projection.projecaoDespesas.toFixed(2)}</strong></div>
        </div>
      </div>

      <div className="card">
        <h3>Distribuição de Despesas por Centro</h3>
        <div className="chart">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie dataKey="value" data={pieData} outerRadius={110} label>
                {pieData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3>Evolução Semanal das Despesas</h3>
        <div className="chart">
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={weeklySeries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} domain={["auto", "auto"]} />
              <Tooltip formatter={(v: number) => `R$ ${v.toFixed(2)}`} />
              <Legend />
              <Bar dataKey="total" name="Despesas da semana" />
              <Line type="monotone" dataKey="acumulado" name="Acumulado no mês" dot />
              <ReferenceLine y={data.projection.mediaSemanal} strokeDasharray="3 3" label={`Média: R$ ${data.projection.mediaSemanal.toFixed(2)}`} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card full">
        <h3>Centros de Custo</h3>
        <div className="table-wrap">
          <table className="table rwd">
            <thead>
              <tr>
                <th>Centro</th><th>Orçamento</th><th>Despesas</th><th>%</th><th>Restante</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.centers.map(c => (
                <tr key={c.centerId}>
                  <td data-label="Centro"><span className="dot" style={{ background: c.color }} /> {c.name}</td>
                  <td data-label="Orçamento">R$ {c.monthlyBudget.toFixed(2)}</td>
                  <td data-label="Despesas">R$ {c.despesas.toFixed(2)}</td>
                  <td data-label="%">
                    <div className="cell-flags">
                      <span className="mono">{c.budgetPercent.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td data-label="Restante">R$ {c.restante.toFixed(2)}</td>
                  <td data-label="Status">
                    <span className={statusBadge[c.status]}>{statusLabel[c.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
