import { create } from "zustand";
import type { Center } from "../types";    
import { api } from "../api/client";
import { toast } from "sonner";

type S = { centers: Center[]; fetchCenters: ()=>Promise<void> };
export const useCenters = create<S>((set)=>({
  centers: [],
  fetchCenters: async ()=> {
    const res = await api.get("/api/centers");
    set({ centers: res.data });
  }
}));

export async function createCenter(payload: Omit<Center,"id">) {
  await api.post("/api/centers", payload);
  toast.success("Centro criado");
}

export async function updateCenter(id:number, payload: Partial<Omit<Center,"id">>) {
  await api.put(`/api/centers/${id}`, payload);
  toast.success("Centro atualizado");
}

export async function deleteCenter(id:number) {
  await api.delete(`/api/centers/${id}`);
  toast.success("Centro removido");
}
