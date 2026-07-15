import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, act, waitFor } from "@testing-library/react"

const mockGet = vi.fn()
const mockPost = vi.fn()

vi.mock("../services/api", () => ({
  default: {
    get: (...args: any[]) => mockGet(...args),
    post: (...args: any[]) => mockPost(...args),
  },
}))

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

import useAssinatura from "./useAssinatura"
import type { Assinatura } from "./useAssinatura"

const mockAssinatura: Assinatura = {
  plano: {
    id: 1,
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

describe("useAssinatura", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("buscarStatus fetches and sets assinatura", async () => {
    mockGet.mockResolvedValue({ data: { error: false, result: mockAssinatura } })

    const { result } = renderHook(() => useAssinatura())

    await act(async () => {
      await result.current.buscarStatus(1)
    })

    expect(mockGet).toHaveBeenCalledWith("/v1/condominios/1/assinatura")
    expect(result.current.assinatura).toEqual(mockAssinatura)
    expect(result.current.loading).toBe(false)
  })

  it("buscarStatus sets error on failure", async () => {
    mockGet.mockRejectedValue({ response: { data: { msg: "Erro" } } })

    const { result } = renderHook(() => useAssinatura())

    await act(async () => {
      await result.current.buscarStatus(1)
    })

    expect(result.current.assinatura).toBeNull()
    expect(result.current.error).toBe("Erro")
  })

  it("contratar calls POST and sets pixInfo on success", async () => {
    const pixResponse = {
      error: false,
      result: {
        assinatura: mockAssinatura,
        plano: mockAssinatura.plano,
        pix: {
          encodedImage: "base64image",
          payload: "00020126580014br.gov.bcb.pix0136test",
          expirationDate: "2026-07-16T23:59:59Z",
        },
      },
    }
    mockPost.mockResolvedValue({ data: pixResponse })

    const { result } = renderHook(() => useAssinatura())

    let success = false
    await act(async () => {
      success = await result.current.contratar(2)
    })

    expect(mockPost).toHaveBeenCalledWith("/v1/assinaturas/contratar", { plano_id: 2 })
    expect(success).toBe(true)
    expect(result.current.pixInfo).toEqual(pixResponse.result.pix)
  })

  it("cancelar calls POST and returns success", async () => {
    mockPost.mockResolvedValue({ data: { error: false, msg: "Assinatura cancelada com sucesso." } })

    const { result } = renderHook(() => useAssinatura())

    let success = false
    await act(async () => {
      success = await result.current.cancelar()
    })

    expect(mockPost).toHaveBeenCalledWith("/v1/assinaturas/cancelar")
    expect(success).toBe(true)
  })

  it("pollingStatus starts setInterval and calls API after delay", async () => {
    vi.useFakeTimers()

    mockGet.mockResolvedValue({ data: { error: false, result: { ...mockAssinatura, status: "ativo" } } })

    const { result } = renderHook(() => useAssinatura())

    await act(async () => {
      result.current.pollingStatus(1)
    })

    await act(async () => {
      vi.advanceTimersByTime(10000)
    })

    expect(mockGet).toHaveBeenCalledWith("/v1/condominios/1/assinatura")

    vi.useRealTimers()
  })

  it("clearPixInfo resets pix state", async () => {
    const { result } = renderHook(() => useAssinatura())

    act(() => {
      result.current.clearPixInfo()
    })

    expect(result.current.pixInfo).toBeNull()
  })
})
