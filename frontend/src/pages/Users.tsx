import { useEffect, useState } from "react";
import { api } from "../api/client";
import { toast } from "sonner";

type User = { id:number; name:string; email:string; role:string };
export default function Users(){
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<Partial<User> & { password?: string }>({ role:"USER" });
  const [editing, setEditing] = useState<User|null>(null);

  async function load(){ const r = await api.get("/api/users"); setUsers(r.data); }
  useEffect(()=>{ load(); },[]);

  async function save(){
    try{
      if (editing) { await api.put(`/api/users/${editing.id}`, form); toast.success("Atualizado"); }
      else         { await api.post(`/api/users`, form); toast.success("Criado"); }
      setForm({ role:"USER" }); setEditing(null); load();
    }catch(e:any){ toast.error(e?.response?.data?.message || "Erro"); }
  }
  async function del(id:number){ await api.delete(`/api/users/${id}`); toast.success("Excluído"); load(); }

  return (
    <div className="grid">
      <div className="card">
        <h3>{editing? "Editar Usuário":"Novo Usuário"}</h3>
        <div className="form">
          <label>Nome<input value={form.name||""} onChange={e=>setForm({...form, name:e.target.value})}/></label>
          <label>Email<input value={form.email||""} onChange={e=>setForm({...form, email:e.target.value})}/></label>
          <label>Senha<input type="password" value={form.password||""} onChange={e=>setForm({...form, password:e.target.value})}/></label>
          <label>Perfil
            <select value={form.role||"USER"} onChange={e=>setForm({...form, role:e.target.value})}>
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
          <div className="actions">
            <button onClick={save}>{editing? "Salvar":"Criar"}</button>
            <button className="ghost" onClick={()=>{setForm({ role:"USER" }); setEditing(null);}}>Limpar</button>
          </div>
        </div>
      </div>
      <div className="card full">
        <h3>Usuários</h3>
        <table className="table">
          <thead><tr><th>ID</th><th>Nome</th><th>Email</th><th>Perfil</th><th>Ações</th></tr></thead>
          <tbody>
            {users.map(u=>(
              <tr key={u.id}>
                <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                <td>
                  <button onClick={()=>{ setEditing(u); setForm({ ...u, password:"" }); }}>Editar</button>
                  <button className="danger" onClick={()=>del(u.id)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
