import { useEffect, useState } from "react";
import { useCenters, createCenter, updateCenter, deleteCenter } from "../store/centers";
import type { Center } from "../types";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const Schema = z.object({
  name: z.string().min(1),
  type: z.enum(["FIXO","VARIAVEL"]),
  monthlyBudget: z.coerce.number().min(0),
  color: z.string().regex(/^#([0-9a-fA-F]{6})$/)
});

type Form = z.infer<typeof Schema>;

export default function Centers() {
  const { centers, fetchCenters } = useCenters();
  const [editing, setEditing] = useState<Center | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Form>({ resolver: zodResolver(Schema), defaultValues: { type:"VARIAVEL", monthlyBudget:0, color:"#3E8EDE" } });

  useEffect(()=>{ fetchCenters(); }, [fetchCenters]);

  const onSubmit = handleSubmit(async (data)=> {
    if (editing) await updateCenter(editing.id, data);
    else await createCenter(data as any);
    reset(); setEditing(null); fetchCenters();
  });

  return (
    <div className="grid">
      <div className="card">
        <h3>{editing ? "Editar Centro" : "Novo Centro"}</h3>
        <form className="form" onSubmit={onSubmit}>
          <label>Nome<input {...register("name")}/>{errors.name && <small>{errors.name.message}</small>}</label>
          <label>Tipo
            <select {...register("type")}>
              <option value="FIXO">Fixo</option>
              <option value="VARIAVEL">Variável</option>
            </select>
          </label>
          <label>Orçamento Mensal<input type="number" step="0.01" {...register("monthlyBudget")}/>{errors.monthlyBudget && <small>{errors.monthlyBudget.message}</small>}</label>
          <label>Cor<input type="color" {...register("color")}/></label>
          <div className="actions"><button type="submit">{editing ? "Salvar" : "Criar"}</button><button type="button" className="ghost" onClick={()=>{reset();setEditing(null);}}>Limpar</button></div>
        </form>
      </div>

      <div className="card full">
        <h3>Centros</h3>
        <table className="table">
          <thead><tr><th>ID</th><th>Nome</th><th>Tipo</th><th>Orçamento</th><th>Cor</th><th>Ações</th></tr></thead>
          <tbody>
            {centers.map(c=>(
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.type}</td>
                <td>R$ {c.monthlyBudget.toFixed(2)}</td>
                <td><span className="dot" style={{background:c.color}}/></td>
                <td>
                  <button onClick={()=>{setEditing(c); reset(c as any);}}>Editar</button>
                  <button className="danger" onClick={()=>{deleteCenter(c.id).then(fetchCenters);}}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
