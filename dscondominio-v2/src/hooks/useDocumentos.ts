import { useEffect, useState, useCallback, useMemo } from "react"
import api from "../services/api"
import { apiErrorMessage } from "../utils/apiError"

const ITEMS_PER_PAGE = 15

export interface TipoDocumento {
  id: number
  nome: string
  slug: string
}

export interface Documento {
  id: number
  titulo: string
  condominio: string
  condominio_id: number
  tipo_id: number
  tipo: { nome: string }
  extensao: string
  hash: string
  download: string
}

export function useDocumentos(condominioId: number | undefined) {
  const [documentos, setDocumentos] = useState<Documento[]>([])
  const [tipos, setTipos] = useState<TipoDocumento[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedTipoSlug, setSelectedTipoSlug] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState("")
  const [page, setPage] = useState(1)

  const fetchTipos = useCallback(async () => {
    try {
      const res = await api.get("/v1/tiposDocumentos")
      const data = Array.isArray(res.data) ? res.data : res.data?.data || []
      setTipos(data)
    } catch {
      // non-critical
    }
  }, [])

  const fetchDocumentos = useCallback(async () => {
    if (!condominioId) {
      setError("Sessão inválida ou Condomínio não identificado.")
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    setPage(1)

    try {
      const params = new URLSearchParams()
      if (selectedTipoSlug) params.set("tipo", selectedTipoSlug)

      const res = await api.get(`/v1/documentos?${params}`)
      const data = Array.isArray(res.data) ? res.data : res.data?.data || []
      setDocumentos(data)
    } catch (err) {
      setError(apiErrorMessage(err, "Erro ao carregar documentos."))
    } finally {
      setLoading(false)
    }
  }, [condominioId, selectedTipoSlug])

  useEffect(() => { fetchTipos() }, [fetchTipos])
  useEffect(() => { fetchDocumentos() }, [fetchDocumentos])

  const filtered = useMemo(() => {
    if (!searchTerm) return documentos
    return documentos.filter((d) =>
      d.titulo.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [documentos, searchTerm])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const paginated = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE
    return filtered.slice(start, start + ITEMS_PER_PAGE)
  }, [filtered, page])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [totalPages, page])

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value)
    setPage(1)
  }, [])

  return {
    documentos,
    tipos,
    loading,
    error,
    selectedTipoSlug,
    searchTerm,
    page,
    totalPages,
    filteredCount: filtered.length,
    paginated,
    setSelectedTipoSlug,
    setPage,
    handleSearchChange,
    refetch: fetchDocumentos,
  }
}
