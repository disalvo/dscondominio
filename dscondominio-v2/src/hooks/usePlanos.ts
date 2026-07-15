import { useState, useEffect } from "react"
import api from "../services/api"

export interface Plano {
  id: number
  nome: string
  slug: string
  preco: number
  limite_unidades: number | null
  limite_armazenamento_mb: number | null
  limite_reservas_mes: number | null
  recursos: string[]
  ativo: boolean
}

interface PlanosResponse {
  error: boolean
  msg?: string
  result?: Plano[]
}

export default function usePlanos() {
  const [planos, setPlanos] = useState<Plano[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPlanos = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get<PlanosResponse>("/v1/planos")
      if (response.data.error || !response.data.result) {
        setError(response.data.msg || "Erro ao carregar planos.")
        setPlanos([])
      } else {
        setPlanos(response.data.result)
      }
    } catch (err: any) {
      const msg = err.response?.data?.msg || err.response?.data?.message || err.message || "Erro ao carregar planos."
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlanos()
  }, [])

  return { planos, loading, error, refetch: fetchPlanos }
}
