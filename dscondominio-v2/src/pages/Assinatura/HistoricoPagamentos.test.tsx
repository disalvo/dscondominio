import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, it, expect, vi } from "vitest"

vi.mock("../../components/common/PageMeta", () => ({
  default: () => null,
}))
vi.mock("../../components/common/PageBreadCrumb", () => ({
  default: ({ pageTitle }: { pageTitle: string }) => <h1>{pageTitle}</h1>,
}))
vi.mock("react-hot-toast", () => ({
  default: { error: vi.fn() },
}))

vi.mock("../../stores/authStore", () => ({
  useAuthStore: vi.fn((selector?: (store: unknown) => unknown) => {
    const store = {
      user: { id: 1, nome: "Test", perfil: "S", condominio_id: 1 },
    }
    return selector ? selector(store) : store
  }),
}))

import HistoricoPagamentos from "./HistoricoPagamentos"

describe("HistoricoPagamentos", () => {
  it("renders without crash", () => {
    render(
      <MemoryRouter>
        <HistoricoPagamentos />
      </MemoryRouter>
    )

    expect(screen.getByText("Histórico de Pagamentos")).toBeInTheDocument()
  })
})
