import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../api/client";
import { useAuth } from "../store/auth";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";

const Schema = z.object({ email: z.string().email(), password: z.string().min(6) });
type Form = z.infer<typeof Schema>;

export default function Login(){
  const { register, handleSubmit, formState:{errors} } = useForm<Form>({ resolver: zodResolver(Schema) });
  const setAuth = useAuth(s=>s.setAuth);
  const nav = useNavigate();

  const onSubmit = handleSubmit(async ({email, password})=>{
    try {
      const r = await api.post("/api/auth/login", { email, password });
      setAuth(r.data.token, r.data.user);
      toast.success("Bem-vindo!");
      nav("/");
    } catch(e:any) {
      toast.error(e?.response?.data?.message || "Falha no login");
    }
  });

  return (
    <div className="centered">
      <div className="card auth">
        <h2>Entrar</h2>
        <form className="form" onSubmit={onSubmit}>
          <label>Email<input {...register("email")}/>{errors.email && <small>{errors.email.message}</small>}</label>
          <label>Senha<input type="password" {...register("password")}/>{errors.password && <small>{errors.password.message}</small>}</label>
          <button type="submit">Entrar</button>
        </form>
        <p className="muted">Sem conta? <Link to="/register">Criar conta</Link></p>
      </div>
    </div>
  );
}
