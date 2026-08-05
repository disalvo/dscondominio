import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"

const mockGet = vi.fn()
const mockPut = vi.fn()
const mockDelete = vi.fn()

vi.mock("../services/api", () => ({
  default: {
    get: (...args: unknown[]) => mockGet(...args),
    put: (...args: unknown[]) => mockPut(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}))

import { useUsuarios } from "./useUsuarios"

describe("useUsuarios", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("fetches usuarios from API and returns array", async () => {
    const mockData = [
      { id: 1, nome: "Joao", email: "joao@test.com", unidade: "101", bloco: "A", perfil: "M" },
      { id: 2, nome: "Maria", email: "maria@test.com", unidade: "102", bloco: "A", perfil: "S" },
    ]
    mockGet.mockResolvedValueOnce({ data: mockData })

    const { result } = renderHook(() => useUsuarios(1))

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockGet).toHaveBeenCalledWith("/v1/usuarios?condominio_id=1")
    expect(result.current.usuarios).toEqual(mockData)
    expect(result.current.error).toBeNull()
  })

  it("updateUsuario sends PUT with correct payload", async () => {
    mockGet.mockResolvedValue({ data: [] })
    mockPut.mockResolvedValue({ data: { error: false } })

    const { result } = renderHook(() => useUsuarios(1))

    await waitFor(() => expect(result.current.loading).toBe(false))

    await result.current.updateUsuario(1, {
      nome: "Joao Editado",
      email: "joao@editado.com",
      bloco: "B",
      unidade: "202",
      condominioId: 1,
    })

    expect(mockPut).toHaveBeenCalledWith("/v1/usuarios/1", {
      nome: "Joao Editado",
      email: "joao@editado.com",
      bloco: "B",
      unidade: "202",
      condominioId: 1,
    })
  })

  it("deleteUsuario sends DELETE with correct id", async () => {
    mockGet.mockResolvedValue({ data: [] })
    mockDelete.mockResolvedValue({ data: { error: false } })

    const { result } = renderHook(() => useUsuarios(1))

    await waitFor(() => expect(result.current.loading).toBe(false))

    await result.current.deleteUsuario(5)

    expect(mockDelete).toHaveBeenCalledWith("/v1/usuarios/5")
  })

  it("tornarSindico sends PUT alterarPerfil with perfil S", async () => {
    mockGet.mockResolvedValue({ data: [] })
    mockPut.mockResolvedValue({ data: { error: false } })

    const { result } = renderHook(() => useUsuarios(1))

    await waitFor(() => expect(result.current.loading).toBe(false))

    await result.current.tornarSindico(3)

    expect(mockPut).toHaveBeenCalledWith("/v1/usuarios/alterarPerfil/3", { perfil: "S" })
  })

  it("handles API error gracefully", async () => {
    mockGet.mockRejectedValueOnce({
      response: { data: { msg: "Erro ao carregar moradores." } },
    })

    const { result } = renderHook(() => useUsuarios(1))

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBe("Erro ao carregar moradores.")
    expect(result.current.usuarios).toEqual([])
  })
})