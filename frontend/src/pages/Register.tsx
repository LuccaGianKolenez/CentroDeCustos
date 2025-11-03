import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../api/client";
import { useAuth } from "../store/auth";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";

const Schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});
type Form = z.infer<typeof Schema>;

export default function Register(){
  const { register, handleSubmit, formState:{errors} } = useForm<Form>({ resolver: zodResolver(Schema) });
  const setAuth = useAuth(s=>s.setAuth);
  const nav = useNavigate();
  const onSubmit = handleSubmit( async (data)=>{
    try{
      const r = await api.post("/api/auth/register", data);
      setAuth(r.data.token, r.data.user);
      toast.success("Conta criada!");
      nav("/");
    } catch(e:any){
      toast.error(e?.response?.data?.message || "Erro ao registrar");
    }
  });

  return (
    <div className="centered">
      <div className="card auth">
        <h2>Criar Conta</h2>
        <form className="form" onSubmit={onSubmit}>
          <label>Nome<input {...register("name")}/>{errors.name && <small>{errors.name.message}</small>}</label>
          <label>Email<input {...register("email")}/>{errors.email && <small>{errors.email.message}</small>}</label>
          <label>Senha<input type="password" {...register("password")}/>{errors.password && <small>{errors.password.message}</small>}</label>
          <button type="submit">Registrar</button>
        </form>
        <p className="muted">Já tem conta? <Link to="/login">Entrar</Link></p>
      </div>
    </div>
  );
}
