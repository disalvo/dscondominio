import { useState, useRef, useCallback } from "react"
import api from "../services/api"
import toast from "react-hot-toast"

export interface PlanoInfo {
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

export interface Assinatura {
  id?: number
  plano: PlanoInfo
  limites: {
    unidades: number | null
    documentos: number | null
    reservas: number | null
  }
  proximo_vencimento: string | null
  status: "ativo" | "inadimplente" | "suspenso" | "cancelado" | "trial"
  assinatura_id?: number
  condominio_id?: number
  plano_id?: number
}

export interface ContratarResponse {
  error: boolean
  msg?: string
  result?: {
    assinatura: Assinatura
    plano: PlanoInfo
    pix: {
      encodedImage: string | null
      payload: string | null
      expirationDate: string | null
    }
  }
}

export default function useAssinatura() {
  const [assinatura, setAssinatura] = useState<Assinatura | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pixInfo, setPixInfo] = useState<{
    encodedImage: string | null
    payload: string | null
    expirationDate: string | null
  } | null>(null)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const buscarStatus = useCallback(async (condominioId: number) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get<{ error: boolean; msg?: string; result?: Assinatura }>(
        `/v1/condominios/${condominioId}/assinatura`
      )
      if (response.data.error || !response.data.result) {
        setError(response.data.msg || "Erro ao buscar status da assinatura.")
        setAssinatura(null)
      } else {
        setAssinatura(response.data.result)
      }
    } catch (err: any) {
      const msg = err.response?.data?.msg || err.response?.data?.message || err.message || "Erro ao buscar status."
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  const contratar = useCallback(async (planoId: number): Promise<boolean> => {
    setLoading(true)
    setError(null)
    setPixInfo(null)
    try {
      const response = await api.post<ContratarResponse>("/v1/assinaturas/contratar", {
        plano_id: planoId,
      })
      if (response.data.error) {
        const msg = response.data.msg || "Erro ao contratar plano."
        setError(msg)
        toast.error(msg)
        return false
      }
      if (response.data.result?.pix) {
        setPixInfo(response.data.result.pix)
      }
      toast.success("Plano contratado com sucesso!")
      return true
    } catch (err: any) {
      const msg = err.response?.data?.msg || err.response?.data?.message || err.message || "Erro ao contratar plano."
      setError(msg)
      toast.error(msg)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const cancelar = useCallback(async (): Promise<boolean> => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post<{ error: boolean; msg?: string }>("/v1/assinaturas/cancelar")
      if (response.data.error) {
        const msg = response.data.msg || "Erro ao cancelar assinatura."
        setError(msg)
        toast.error(msg)
        return false
      }
      toast.success("Assinatura cancelada com sucesso.")
      setAssinatura(null)
      return true
    } catch (err: any) {
      const msg = err.response?.data?.msg || err.response?.data?.message || err.message || "Erro ao cancelar."
      setError(msg)
      toast.error(msg)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const pollingStatus = useCallback(
    (condominioId: number, onComplete?: () => void) => {
      let iter = 0
      const maxIter = 60

      if (pollingRef.current) {
        clearInterval(pollingRef.current)
      }

      pollingRef.current = setInterval(async () => {
        iter++
        if (iter >= maxIter) {
          if (pollingRef.current) clearInterval(pollingRef.current)
          pollingRef.current = null
          return
        }
        try {
          const response = await api.get<{ error: boolean; result?: Assinatura }>(
            `/v1/condominios/${condominioId}/assinatura`
          )
          if (response.data.result && response.data.result.status === "ativo") {
            setAssinatura(response.data.result)
            if (pollingRef.current) clearInterval(pollingRef.current)
            pollingRef.current = null
            setPixInfo(null)
            onComplete?.()
          }
        } catch {
          // Polling errors are silently ignored
        }
      }, 10000)
    },
    []
  )

  const clearPixInfo = useCallback(() => {
    setPixInfo(null)
  }, [])

  return {
    assinatura,
    loading,
    error,
    pixInfo,
    buscarStatus,
    contratar,
    cancelar,
    pollingStatus,
    clearPixInfo,
  }
}
