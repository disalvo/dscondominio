import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"

const mockGet = vi.fn()

vi.mock("../services/api", () => ({
  default: {
    get: (...args: any[]) => mockGet(...args),
  },
}))

import usePagamentos from "./usePagamentos"
import type { Pagamento } from "./usePagamentos"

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
    valor: 49.90,
    forma_pagamento: "PIX",
    status: "PENDING",
    vencimento: "2026-08-01",
    data_pagamento: null,
    description: null,
    created_at: "2026-07-02T10:00:00Z",
  },
]

describe("usePagamentos", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns items on success", async () => {
    mockGet.mockResolvedValue({
      data: {
        error: false,
        result: {
          data: mockPagamentos,
          total: 2,
          page: 1,
          per_page: 15,
          total_pago_periodo: 49.90,
          proximo_vencimento: "2026-08-01",
        },
      },
    })

    const { result } = renderHook(() => usePagamentos())

    result.current.fetchPagamentos(1)

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.items).toEqual(mockPagamentos)
    expect(result.current.totalCount).toBe(2)
    expect(result.current.totalPages).toBe(1)
    expect(result.current.totalPagoPeriodo).toBe(49.90)
    expect(result.current.proximoVencimento).toBe("2026-08-01")
    expect(result.current.error).toBeNull()
  })

  it("sets error on API failure", async () => {
    mockGet.mockRejectedValue({ response: { data: { msg: "Erro ao buscar pagamentos." } } })

    const { result } = renderHook(() => usePagamentos())

    result.current.fetchPagamentos(1)

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.items).toEqual([])
    expect(result.current.error).toBe("Erro ao buscar pagamentos.")
  })
})
