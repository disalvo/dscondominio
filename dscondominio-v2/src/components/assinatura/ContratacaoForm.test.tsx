import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { describe, it, expect, vi } from "vitest"
import ContratacaoForm from "./ContratacaoForm"

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe("ContratacaoForm", () => {
  it("renders plano nome and preco", () => {
    renderWithRouter(
      <ContratacaoForm
        planoNome="Essencial"
        planoPreco={49.90}
        loading={false}
        pixInfo={null}
        onConfirm={vi.fn()}
      />
    )

    expect(screen.getByText(/Essencial/)).toBeInTheDocument()
    const precoElements = screen.getAllByText(/49,90/)
    expect(precoElements.length).toBeGreaterThanOrEqual(1)
  })

  it("checkbox is required before submit", async () => {
    const onConfirm = vi.fn()
    const user = userEvent.setup()

    renderWithRouter(
      <ContratacaoForm
        planoNome="Essencial"
        planoPreco={49.90}
        loading={false}
        pixInfo={null}
        onConfirm={onConfirm}
      />
    )

    const submitButton = screen.getByText("Confirmar e Pagar")
    expect(submitButton).toBeDisabled()

    const checkbox = screen.getByRole("checkbox")
    await user.click(checkbox)
    expect(submitButton).toBeEnabled()

    await user.click(submitButton)
    expect(onConfirm).toHaveBeenCalledWith(true)
  })

  it("does not call onConfirm when checkbox is unchecked", async () => {
    const onConfirm = vi.fn()
    const user = userEvent.setup()

    renderWithRouter(
      <ContratacaoForm
        planoNome="Essencial"
        planoPreco={49.90}
        loading={false}
        pixInfo={null}
        onConfirm={onConfirm}
      />
    )

    const submitButton = screen.getByText("Confirmar e Pagar")
    await user.click(submitButton)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it("disables button when loading", () => {
    renderWithRouter(
      <ContratacaoForm
        planoNome="Essencial"
        planoPreco={49.90}
        loading={true}
        pixInfo={null}
        onConfirm={vi.fn()}
      />
    )

    const submitButton = screen.getByText("Contratando...")
    expect(submitButton).toBeDisabled()
  })

  it("shows PixQRCode when pixInfo is provided", () => {
    renderWithRouter(
      <ContratacaoForm
        planoNome="Essencial"
        planoPreco={49.90}
        loading={false}
        pixInfo={{
          encodedImage: null,
          payload: "test-pix-payload",
          expirationDate: "2026-07-16T23:59:59Z",
        }}
        onConfirm={vi.fn()}
      />
    )

    expect(screen.getByText("Pagamento via PIX")).toBeInTheDocument()
    expect(screen.getByText("Copiar Código PIX")).toBeInTheDocument()
  })
})
