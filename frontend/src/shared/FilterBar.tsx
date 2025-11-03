import { useFilters } from "../store/filters";
import { useEffect } from "react";
import { useCenters } from "../store/centers";
import { exportCSV, exportPDF } from "./exporters";

export default function FilterBar() {
  const { month, setMonth, centerId, setCenterId } = useFilters();
  const { centers, fetchCenters } = useCenters();

  useEffect(() => { fetchCenters(); }, [fetchCenters]);

  return (
    <div className="filterbar">
      <div className="group">
        <label htmlFor="month">Mês</label>
        <input
          id="month"
          type="month"
          value={month}
          onChange={(e)=>setMonth(e.target.value)}
        />
      </div>

      <div className="group">
        <label htmlFor="center">Centro</label>
        <select
          id="center"
          value={centerId ?? ""}
          onChange={(e)=>setCenterId(e.target.value ? Number(e.target.value): null)}
        >
          <option value="">Todos</option>
          {centers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="group actions">
        <button
          className="ghost"
          id="btn-export-csv"
          onClick={()=>exportCSV(month, centerId)}
        >
          Exportar CSV
        </button>
        <button
          id="btn-export-pdf"
          onClick={()=>exportPDF(month, centerId)}
        >
          Exportar PDF
        </button>
      </div>
    </div>
  );
}
