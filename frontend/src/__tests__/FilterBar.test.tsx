import { render, screen } from "@testing-library/react";
import FilterBar from "../shared/FilterBar";
import { useFilters } from "../store/filters";
import { useCenters } from "../store/centers";

// mocks simples
vi.mock("../store/centers", async () => {
  const actual = await vi.importActual<any>("../store/centers");
  return {
    ...actual,
    useCenters: () => ({ centers: [{id:1,name:"Mercado",type:"VARIAVEL",monthlyBudget:100,color:"#f00"}], fetchCenters: vi.fn() })
  };
});

test("renderiza mês e select de centro", () => {
  render(<FilterBar />);
  expect(screen.getByLabelText(/Mês/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Centro/i)).toBeInTheDocument();
});
