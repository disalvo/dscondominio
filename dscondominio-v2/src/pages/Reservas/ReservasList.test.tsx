import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ReservasList from "./ReservasList";

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

const mockRecursos = [
  { id: 1, nome: "Salão de festas", agendamento: "diario", tempo_reserva: 0 },
  { id: 2, nome: "Office", agendamento: "horario", tempo_reserva: 0 },
];

const mockReservas = [
  {
    id: 1,
    data: "19/05/2026",
    dataSolicitacao: "18/05/2026 22:09",
    horario: null,
    recurso: "Salão de festas",
    status: "P",
    statusStr: "Pendente",
    podeCancelar: false,
  },
  {
    id: 2,
    data: "20/05/2026",
    dataSolicitacao: "18/05/2026 22:12",
    horario: null,
    recurso: "Churrasqueira",
    status: "P",
    statusStr: "Pendente",
    podeCancelar: true,
  },
  {
    id: 3,
    data: "20/05/2026",
    dataSolicitacao: "18/05/2026 22:12",
    horario: "14:00",
    recurso: "Office",
    status: "C",
    statusStr: "Confirmada",
    podeCancelar: true,
  },
];

const mockGet = vi.hoisted(() => vi.fn());
const mockPost = vi.hoisted(() => vi.fn());

vi.mock("../../services/api", () => ({
  default: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
  },
}));

const toastSuccess = vi.hoisted(() => vi.fn());
const toastError = vi.hoisted(() => vi.fn());

vi.mock("react-hot-toast", () => ({
  default: Object.assign(vi.fn(), { success: toastSuccess, error: toastError }),
  Toaster: () => null,
}));

vi.mock("../../components/common/PageMeta", () => ({
  default: () => null,
}));

vi.mock("../../components/form/date-picker", () => ({
  default: ({
    onChange,
    label,
  }: {
    onChange?: (a: unknown[], b: string) => void;
    label?: string;
  }) => (
    <div>
      {label && <label>{label}</label>}
      <input
        data-testid="date-picker-input"
        type="date"
        onChange={(e) => onChange?.([], e.target.value)}
      />
    </div>
  ),
}));

function setup() {
  Object.defineProperty(navigator, "language", {
    value: "pt-BR",
    configurable: true,
  });
}

describe("ReservasList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setup();
  });

  it("renders loading state initially", () => {
    mockGet.mockResolvedValue({ data: [] });
    renderWithRouter(<ReservasList />);
    expect(screen.getByText("Carregando reservas...")).toBeInTheDocument();
  });

  it("renders reservas list after fetch", async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === "/v1/reservas") return Promise.resolve({ data: mockReservas });
      if (url === "/v1/recursos") return Promise.resolve({ data: [] });
      return Promise.reject(new Error("unknown"));
    });

    renderWithRouter(<ReservasList />);

    await waitFor(() => {
      expect(screen.getByText("Salão de festas")).toBeInTheDocument();
    });

    expect(screen.getByText("Churrasqueira")).toBeInTheDocument();
    expect(screen.getByText("Office")).toBeInTheDocument();
  });

  it("renders empty state when no reservas", async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === "/v1/reservas") return Promise.resolve({ data: [] });
      if (url === "/v1/recursos") return Promise.resolve({ data: [] });
      return Promise.reject(new Error("unknown"));
    });

    renderWithRouter(<ReservasList />);

    await waitFor(() => {
      expect(screen.getByText("Nenhuma reserva encontrada.")).toBeInTheDocument();
    });
  });

  it("shows error state on fetch failure", async () => {
    mockGet.mockRejectedValue(new Error("Network error"));

    renderWithRouter(<ReservasList />);

    await waitFor(() => {
      expect(screen.getByText("Network error")).toBeInTheDocument();
    });
  });

  describe("create reservation", () => {
    beforeEach(() => {
      mockGet.mockImplementation((url: string) => {
        if (url === "/v1/reservas") return Promise.resolve({ data: mockReservas });
        if (url === "/v1/recursos") return Promise.resolve({ data: mockRecursos });
        return Promise.reject(new Error("unknown"));
      });
    });

    it("opens modal when clicking Nova Reserva", async () => {
      renderWithRouter(<ReservasList />);

      await waitFor(() => {
        expect(screen.getByText("Salão de festas")).toBeInTheDocument();
      });

      await userEvent.click(screen.getByText("Nova Reserva"));

      expect(screen.getByText("Área Comum *")).toBeInTheDocument();
      expect(screen.getByText("Data *")).toBeInTheDocument();
    });

    it("creates a reserva with agendamento diario", async () => {
      mockPost.mockResolvedValue({ data: { msg: "ok" } });

      renderWithRouter(<ReservasList />);

      await waitFor(() => {
        expect(screen.getByText("Salão de festas")).toBeInTheDocument();
      });

      await userEvent.click(screen.getByText("Nova Reserva"));

      await userEvent.selectOptions(screen.getByRole("combobox"), "1");

      const dateInput = screen.getByTestId("date-picker-input");
      await userEvent.clear(dateInput);
      await userEvent.type(dateInput, "2026-06-01");

      await userEvent.click(screen.getByText("Reservar"));

      await waitFor(() => {
        expect(mockPost).toHaveBeenCalledWith("/v1/reservas", {
          recurso_id: "1",
          data: "2026-06-01",
        });
      });

      expect(toastSuccess).toHaveBeenCalledWith("Reserva criada com sucesso!");
    });

    it("creates a reserva with agendamento horario", async () => {
      mockPost.mockResolvedValue({ data: { msg: "ok" } });

      renderWithRouter(<ReservasList />);

      await waitFor(() => {
        expect(screen.getByText("Salão de festas")).toBeInTheDocument();
      });

      await userEvent.click(screen.getByText("Nova Reserva"));

      await userEvent.selectOptions(screen.getByRole("combobox"), "2");

      expect(screen.getByLabelText("Horário *")).toBeInTheDocument();

      const dateInput = screen.getByTestId("date-picker-input");
      await userEvent.clear(dateInput);
      await userEvent.type(dateInput, "2026-06-01");

      const timeInput = screen.getByLabelText("Horário *");
      await userEvent.clear(timeInput);
      await userEvent.type(timeInput, "14:00");

      await userEvent.click(screen.getByText("Reservar"));

      await waitFor(() => {
        expect(mockPost).toHaveBeenCalledWith("/v1/reservas", {
          recurso_id: "2",
          data: "2026-06-01",
          horario: "14:00",
        });
      });

      expect(toastSuccess).toHaveBeenCalledWith("Reserva criada com sucesso!");
    });

    it("shows toast error when creation fails", async () => {
      mockPost.mockRejectedValue({
        response: { data: { msg: "Data indisponível" } },
      });

      renderWithRouter(<ReservasList />);

      await waitFor(() => {
        expect(screen.getByText("Salão de festas")).toBeInTheDocument();
      });

      await userEvent.click(screen.getByText("Nova Reserva"));

      await userEvent.selectOptions(screen.getByRole("combobox"), "1");

      const dateInput = screen.getByTestId("date-picker-input");
      await userEvent.clear(dateInput);
      await userEvent.type(dateInput, "2026-06-01");

      await userEvent.click(screen.getByText("Reservar"));

      await waitFor(() => {
        expect(toastError).toHaveBeenCalledWith("Data indisponível");
      });
    });
  });
});
