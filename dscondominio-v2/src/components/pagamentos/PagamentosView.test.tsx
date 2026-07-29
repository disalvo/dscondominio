import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, it, expect, vi } from "vitest"
import PagamentosView from "./PagamentosView"
import type { Pagamento } from "../../hooks/usePagamentos"

const mockPagamentos: Pagamento[] = [
  {
    id: 1,
    condominio_assinatura_id: 1,
    gateway_payment_id: "pay_001",
    gateway: "asaas",
    valor: 49.90,
    forma_pagamento: "PIX",
    status: "RECEIVED",
    vencimento: "2026-07-01",
    data_pagamento: "2026-07-02 10:00:00",
    description: null,
    created_at: "2026-07-02T10:00:00Z",
  },
  {
    id: 2,
    condominio_assinatura_id: 1,
    gateway_payment_id: "pay_002",
    gateway: "asaas",
    valor: 100.00,
    forma_pagamento: "PIX",
    status: "PENDING",
    vencimento: "2026-08-01",
    data_pagamento: null,
    description: null,
    created_at: "2026-07-02T10:00:00Z",
  },
  {
    id: 3,
    condominio_assinatura_id: 1,
    gateway_payment_id: "pay_003",
    gateway: "asaas",
    valor: 49.90,
    forma_pagamento: "PIX",
    status: "OVERDUE",
    vencimento: "2026-06-01",
    data_pagamento: null,
    description: null,
    created_at: "2026-07-02T10:00:00Z",
  },
]

const defaultProps = {
  items: mockPagamentos,
  loading: false,
  error: null,
  page: 1,
  totalPages: 1,
  totalCount: 3,
  totalPagoPeriodo: 49.90,
  proximoVencimento: "2026-08-01",
  filters: { status: "", data_inicio: "", data_fim: "" },
  onChangeFilter: vi.fn(),
  onChangePage: vi.fn(),
  onRetry: vi.fn(),
}

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe("PagamentosView", () => {
  it("renders pagamentos with different statuses", () => {
    renderWithRouter(<PagamentosView {...defaultProps} />)

    expect(screen.getAllByText("2026-07-01").length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText("2026-08-01").length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText("2026-06-01").length).toBeGreaterThanOrEqual(1)

    expect(screen.getAllByText("Recebido").length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText("Pendente").length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText("Vencido").length).toBeGreaterThanOrEqual(1)
  })

  it("renders empty state", () => {
    renderWithRouter(<PagamentosView {...defaultProps} items={[]} totalCount={0} />)

    expect(screen.getByText("Nenhum pagamento registrado ainda")).toBeInTheDocument()
  })

  it("renders loading state", () => {
    const { container } = renderWithRouter(<PagamentosView {...defaultProps} loading={true} />)

    expect(container.querySelector(".animate-pulse")).toBeTruthy()
  })

  it("renders error state with retry button", () => {
    renderWithRouter(<PagamentosView {...defaultProps} error="Erro de rede" />)

    expect(screen.getByText("Erro de rede")).toBeInTheDocument()
    expect(screen.getByText("Tentar novamente")).toBeInTheDocument()
  })
})
