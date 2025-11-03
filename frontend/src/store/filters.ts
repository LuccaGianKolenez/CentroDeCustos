import { create } from "zustand";

const now = new Date();
const defaultMonth = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;

type S = { month:string; centerId:number|null; setMonth:(m:string)=>void; setCenterId:(id:number|null)=>void };
export const useFilters = create<S>((set)=>({
  month: defaultMonth,
  centerId: null,
  setMonth: (month)=>set({ month }),
  setCenterId: (centerId)=>set({ centerId })
}));
