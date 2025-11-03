import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { Item } from "../types";
import { useFilters } from "../store/filters";
import dayjs from "dayjs";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCenters } from "../store/centers";
import { toast } from "sonner";

const Schema = z.object({
  description: z.string().min(1),
  value: z.coerce.number().positive(),
  date: z.string(),
  type: z.enum(["DESPESA", "RECEITA"]),
  centerId: z.coerce.number().int().positive()
});
type Form = z.infer<typeof Schema>;

export default function Items() {
  const { month, centerId } = useFilters();
  const { centers, fetchCenters } = useCenters();
  const [items, setItems] = useState<Item[]>([]);
  const [editing, setEditing] = useState<Item | null>(null);
  const today = dayjs().format("YYYY-MM-DD");

  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<Form>({ resolver: zodResolver(Schema), defaultValues: { type: "DESPESA", date: today } });

  async function load() {
    const res = await api.get("/api/items", { params: { month, centerId: centerId ?? undefined } });
    setItems(res.data);
  }

  useEffect(() => { fetchCenters(); }, [fetchCenters]);
  useEffect(() => { load(); }, [month, centerId]);

  const onSubmit = handleSubmit(async (data) => {
    if (data.type === "DESPESA" && dayjs(data.date).isAfter(dayjs(), "day")) {
      toast.error("Não é permitido registrar despesa em data futura.");
      return;
    }
    try {
      if (editing) {
        await api.put(`/api/items/${editing.id}`, data);
        toast.success("Lançamento atualizado");
      } else {
        const r = await api.post("/api/items", data);
        if (r.data.overBudgetPercent) toast.warning(`Despesa criou estouro de orçamento: ${r.data.overBudgetPercent}%`);
        else toast.success("Lançamento criado");
      }
      reset({ type: "DESPESA", date: today } as any);
      setEditing(null);
      load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Erro");
    }
  });

  const formatBR = (iso: string) => {
    if (!iso) return "";
    const [y, m, d] = iso.slice(0, 10).split("-");
    return `${d}/${m}/${y}`;
  };

  return (
    <div className="grid">
      <div className="card">
        <h3>{editing ? "Editar Lançamento" : "Novo Lançamento"}</h3>
        <form className="form" onSubmit={onSubmit}>
          <label>Descrição<input {...register("description")} />{errors.description && <small>{errors.description.message}</small>}</label>
          <label>Valor<input type="number" step="0.01" {...register("value")} />{errors.value && <small>{errors.value.message}</small>}</label>
          <label>Data<input type="date" max={today} {...register("date")} /></label>
          <label>Tipo
            <select {...register("type")}>
              <option value="DESPESA">Despesa</option>
              <option value="RECEITA">Receita</option>
            </select>
          </label>
          <label>Centro
            <select {...register("centerId")}>
              {centers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <div className="actions">
            <button type="submit">{editing ? "Salvar" : "Criar"}</button>
            <button type="button" className="ghost" onClick={() => { reset({ type: "DESPESA", date: today } as any); setEditing(null); }}>Limpar</button>
          </div>
        </form>
      </div>

      <div className="card full">
        <h3>Lançamentos ({month}{centerId ? ` • Centro ${centerId}` : ""})</h3>
        <table className="table rwd">
          <thead><tr><th>Data</th><th>Descrição</th><th>Tipo</th><th>Valor</th><th>Centro</th><th>Ações</th></tr></thead>
          <tbody>
            {items.map(it => (
              <tr key={it.id}>
                <td data-label="Data">{formatBR(it.date)}</td>
                <td data-label="Descrição">{it.description}</td>
                <td data-label="Tipo">{it.type === "DESPESA" ? "Despesa" : "Receita"}</td>
                <td data-label="Valor">R$ {it.value.toFixed(2)}</td>
                <td data-label="Centro">{centers.find(c => c.id === it.centerId)?.name || it.centerId}</td>
                <td data-label="Ações">
                  <div className="row-actions">
                    <button onClick={() => { setEditing(it); reset({ ...it, date: it.date.slice(0, 10) }); }}>Editar</button>
                    <button className="danger" onClick={async () => { await api.delete(`/api/items/${it.id}`); toast.success("Excluído"); load(); }}>Excluir</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
