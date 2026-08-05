import { useEffect, useState, useCallback, useMemo } from "react"
import api from "../services/api"
import { apiErrorMessage } from "../utils/apiError"

const ITEMS_PER_PAGE = 15

export interface Usuario {
  id: number
  nome: string
  email: string
  unidade: string
  bloco: string
  perfil: string
}

export function useUsuarios(condominioId: number | undefined) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [page, setPage] = useState(1)

  const fetchUsuarios = useCallback(async () => {
    if (!condominioId) {
      setError("Sessão inválida ou Condomínio não identificado.")
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    setPage(1)

    try {
      const res = await api.get(`/v1/usuarios?condominio_id=${condominioId}`)
      const data = Array.isArray(res.data) ? res.data : res.data?.data || []
      setUsuarios(data)
    } catch (err) {
      setError(apiErrorMessage(err, "Erro ao carregar moradores."))
    } finally {
      setLoading(false)
    }
  }, [condominioId])

  useEffect(() => { fetchUsuarios() }, [fetchUsuarios])

  const updateUsuario = useCallback(async (id: number, data: { nome: string; email: string; bloco: string; unidade: string; condominioId?: number }) => {
    const res = await api.put(`/v1/usuarios/${id}`, data)
    await fetchUsuarios()
    return res.data
  }, [fetchUsuarios])

  const deleteUsuario = useCallback(async (id: number) => {
    const res = await api.delete(`/v1/usuarios/${id}`)
    await fetchUsuarios()
    return res.data
  }, [fetchUsuarios])

  const tornarSindico = useCallback(async (id: number) => {
    const res = await api.put(`/v1/usuarios/alterarPerfil/${id}`, { perfil: "S" })
    await fetchUsuarios()
    return res.data
  }, [fetchUsuarios])

  const filtered = useMemo(() => {
    if (!searchTerm) return usuarios
    const term = searchTerm.toLowerCase()
    return usuarios.filter((u) =>
      u.nome.toLowerCase().includes(term) || u.email.toLowerCase().includes(term),
    )
  }, [usuarios, searchTerm])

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
    usuarios,
    loading,
    error,
    searchTerm,
    page,
    totalPages,
    filteredCount: filtered.length,
    paginated,
    setPage,
    handleSearchChange,
    refetch: fetchUsuarios,
    updateUsuario,
    deleteUsuario,
    tornarSindico,
  }
}