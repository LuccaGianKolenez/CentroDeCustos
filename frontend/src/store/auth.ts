import { create } from "zustand";
type User = { id:number; name:string; email:string; role:string };
type S = {
  token: string | null;
  user: User | null;
  setAuth: (t:string, u:User)=>void;
  clear: ()=>void;
};
export const useAuth = create<S>((set)=>({
  token: localStorage.getItem("token"),
  user: localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null,
  setAuth: (token, user) => { localStorage.setItem("token", token); localStorage.setItem("user", JSON.stringify(user)); set({ token, user }); },
  clear: () => { localStorage.removeItem("token"); localStorage.removeItem("user"); set({ token: null, user: null }); }
}));
