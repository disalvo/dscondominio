import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, it, expect, vi } from "vitest"
import PlanosView from "./PlanosView"
import type { Plano } from "../../hooks/usePlanos"

const mockPlanos: Plano[] = [
  {
    id: 1,
    nome: "Gratuito",
    slug: "gratuito",
    preco: 0,
    limite_unidades: 10,
    limite_armazenamento_mb: 100,
    limite_reservas_mes: 5,
    recursos: ["Suporte básico"],
    ativo: true,
  },
  {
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
  {
    id: 3,
    nome: "Premium",
    slug: "premium",
    preco: 99.90,
    limite_unidades: 200,
    limite_armazenamento_mb: 2000,
    limite_reservas_mes: 100,
    recursos: ["Suporte 24h", "Relatórios avançados"],
    ativo: true,
  },
  {
    id: 4,
    nome: "Administradora",
    slug: "administradora",
    preco: 0,
    limite_unidades: null,
    limite_armazenamento_mb: null,
    limite_reservas_mes: null,
    recursos: ["Gerenciamento de múltiplos condomínios"],
    ativo: true,
  },
]

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe("PlanosView", () => {
  it("renders all planos", () => {
    renderWithRouter(<PlanosView planos={mockPlanos} onAssinar={vi.fn()} />)

    expect(screen.getByText("Gratuito")).toBeInTheDocument()
    expect(screen.getByText("Essencial")).toBeInTheDocument()
    expect(screen.getByText("Premium")).toBeInTheDocument()
    expect(screen.getByText("Administradora")).toBeInTheDocument()
  })

  it("renders Assinar buttons for each plano", () => {
    renderWithRouter(<PlanosView planos={mockPlanos} onAssinar={vi.fn()} />)

    const buttons = screen.getAllByText("Assinar")
    expect(buttons.length).toBe(3)
  })

  it("shows Plano Atual for current plan", () => {
    renderWithRouter(
      <PlanosView planos={mockPlanos} currentPlanoSlug="gratuito" onAssinar={vi.fn()} />
    )

    const elements = screen.getAllByText("Plano Atual")
    expect(elements.length).toBe(2)
  })

  it("renders loading skeleton when loading", () => {
    const { container } = renderWithRouter(
      <PlanosView planos={[]} onAssinar={vi.fn()} loading />
    )

    const skeletons = container.querySelectorAll(".animate-pulse")
    expect(skeletons.length).toBe(4)
  })

  it("renders preco for Gratuito as Grátis", () => {
    renderWithRouter(<PlanosView planos={mockPlanos} onAssinar={vi.fn()} />)

    expect(screen.getByText("Grátis")).toBeInTheDocument()
  })
})
