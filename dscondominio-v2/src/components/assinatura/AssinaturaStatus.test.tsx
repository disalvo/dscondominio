import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, it, expect, vi } from "vitest"
import AssinaturaStatusView from "./AssinaturaStatus"
import type { Assinatura } from "../../hooks/useAssinatura"

const mockAssinatura: Assinatura = {
  plano: {
    id: 2,
    nome: "Essencial",
    slug: "essencial",
    preco: 49.90,
    limite_unidades: 50,
    limite_armazenamento_mb: 500,
    limite_reservas_mes: 20,
    recursos: ["Suporte prioritário"],
    ativo: true,
  },
  limites: {
    unidades: 50,
    documentos: 500,
    reservas: 20,
  },
  proximo_vencimento: "2026-08-15",
  status: "ativo",
}

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe("AssinaturaStatusView", () => {
  it("renders plano nome and status", () => {
    renderWithRouter(
      <AssinaturaStatusView assinatura={mockAssinatura} />
    )

    expect(screen.getByText("Essencial")).toBeInTheDocument()
    expect(screen.getByText("Ativo")).toBeInTheDocument()
    expect(screen.getByText("Vencimento: 2026-08-15")).toBeInTheDocument()
  })

  it("renders progress bars for limites", () => {
    renderWithRouter(
      <AssinaturaStatusView assinatura={mockAssinatura} />
    )

    expect(screen.getByText("Unidades")).toBeInTheDocument()
    expect(screen.getByText("Documentos")).toBeInTheDocument()
    expect(screen.getByText("Reservas")).toBeInTheDocument()
  })

  it("renders upgrade button when onUpgrade provided", () => {
    renderWithRouter(
      <AssinaturaStatusView assinatura={mockAssinatura} onUpgrade={vi.fn()} />
    )

    expect(screen.getByText("Fazer Upgrade")).toBeInTheDocument()
  })

  it("renders cancelar button when onCancelar provided", () => {
    renderWithRouter(
      <AssinaturaStatusView assinatura={mockAssinatura} onCancelar={vi.fn()} />
    )

    expect(screen.getByText("Cancelar")).toBeInTheDocument()
  })
})
