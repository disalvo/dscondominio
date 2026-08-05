import { useState, useCallback } from "react"
import api from "../services/api"
import { apiErrorMessage } from "../utils/apiError"

export interface Pagamento {
  id: number
  condominio_assinatura_id: number
  gateway_payment_id: string
  gateway: string
  valor: number
  forma_pagamento: string
  status: string
  vencimento: string
  data_pagamento: string | null
  description: string | null
  created_at: string
}

interface PagamentosResponse {
  data: Pagamento[]
  total: number
  page: number
  per_page: number
  total_pago_periodo: number
  proximo_vencimento: string | null
}

export default function usePagamentos() {
  const [items, setItems] = useState<Pagamento[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [filters, setFilters] = useState<{ status: string; data_inicio: string; data_fim: string }>({
    status: "",
    data_inicio: "",
    data_fim: "",
  })
  const [totalPagoPeriodo, setTotalPagoPeriodo] = useState(0)
  const [proximoVencimento, setProximoVencimento] = useState<string | null>(null)

  const fetchPagamentos = useCallback(async (condominioId: number, pageNum = 1) => {
    setLoading(true)
    setError(null)
    try {
      const params: Record<string, string | number> = { page: pageNum, per_page: 15 }
      if (filters.status) params.status = filters.status
      if (filters.data_inicio) params.data_inicio = filters.data_inicio
      if (filters.data_fim) params.data_fim = filters.data_fim

      const response = await api.get<{ error: boolean; result?: PagamentosResponse }>(
        `/v1/condominios/${condominioId}/pagamentos`,
        { params }
      )
      if (response.data.error || !response.data.result) {
        setError("Erro ao buscar pagamentos.")
        return
      }
      const result = response.data.result
      setItems(result.data)
      setTotalCount(result.total)
      setTotalPages(Math.ceil(result.total / result.per_page))
      setPage(result.page)
      setTotalPagoPeriodo(result.total_pago_periodo)
      setProximoVencimento(result.proximo_vencimento)
    } catch (err) {
      const msg = apiErrorMessage(err, "Erro ao buscar pagamentos.")
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [filters])

  const setFilter = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }, [])

  return {
    items,
    loading,
    error,
    page,
    totalPages,
    totalCount,
    filters,
    setFilter,
    setPage,
    fetchPagamentos,
    totalPagoPeriodo,
    proximoVencimento,
  }
}
