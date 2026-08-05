import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"

const mockGet = vi.fn()

vi.mock("../services/api", () => ({
  default: {
    get: (...args: unknown[]) => mockGet(...args),
  },
}))

import usePlanos from "./usePlanos"
import type { Plano } from "./usePlanos"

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
]

describe("usePlanos", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("starts with loading state", () => {
    mockGet.mockResolvedValue({ data: { error: false, result: [] } })
    const { result } = renderHook(() => usePlanos())
    expect(result.current.loading).toBe(true)
  })

  it("returns planos on success", async () => {
    mockGet.mockResolvedValue({ data: { error: false, result: mockPlanos } })

    const { result } = renderHook(() => usePlanos())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.planos).toEqual(mockPlanos)
    expect(result.current.error).toBeNull()
  })

  it("sets error on API failure", async () => {
    mockGet.mockRejectedValue({ response: { data: { msg: "Erro ao carregar planos." } } })

    const { result } = renderHook(() => usePlanos())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.planos).toEqual([])
    expect(result.current.error).toBe("Erro ao carregar planos.")
  })

  it("sets error when response has error true", async () => {
    mockGet.mockResolvedValue({ data: { error: true, msg: "Erro interno." } })

    const { result } = renderHook(() => usePlanos())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBe("Erro interno.")
  })
})
