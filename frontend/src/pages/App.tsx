import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import FilterBar from "../shared/FilterBar";
import { useAuth } from "../store/auth";

export default function App() {
  const loc = useLocation();
  const nav = useNavigate();
  const { user, clear } = useAuth();

  // Mini-guard: se não logado, redireciona
  if (!user && loc.pathname !== "/login" && loc.pathname !== "/register") {
    nav("/login");
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="brand">Centro de Custos</h1>
        {user && (
          <>
            <nav>
              <Link className={loc.pathname==="/" ? "active":""} to="/">Dashboard</Link>
              <Link className={loc.pathname.startsWith("/centros") ? "active":""} to="/centros">Centros</Link>
              <Link className={loc.pathname.startsWith("/lancamentos") ? "active":""} to="/lancamentos">Lançamentos</Link>
              <Link className={loc.pathname.startsWith("/usuarios") ? "active":""} to="/usuarios">Usuários</Link>
            </nav>
            <div className="userbox">
              <div className="u-name">{user.name}</div>
              <button className="ghost" onClick={()=>{ clear(); nav("/login"); }}>Sair</button>
            </div>
          </>
        )}
      </aside>
      <main className="content">
        {user && <FilterBar/>}
        <Outlet/>
      </main>
    </div>
  );
}
