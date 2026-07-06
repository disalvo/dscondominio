import { useState } from "react"
import api from "../services/api"
import { useNavigate } from "react-router"

// Types para os endpoints de registro
export interface RegisterCondominioData {
  nome_sindico: string
  email_sindico: string
  senha_sindico: string
  cep: string
  nome_condominio: string
  numero: string
  bloco?: string
}

export interface RegisterCondominioResponse {
  error: boolean
  msg: string
  result?: {
    usuario: {
      id: number
      nome: string
      email: string
    }
    condominio: {
      id: number
      nome: string
    }
    invite_link: string
    api_token: string
  }
}

export interface RegisterMoradorData {
  nome: string
  email: string
  senha: string
  numero: string
  bloco: string
  invite_token: string
}

export interface RegisterMoradorResponse {
  error: boolean
  msg: string
  result?: {
    usuario: {
      id: number
      nome: string
      email: string
    }
    api_token: string
  }
}

export interface InviteInfoResponse {
  error: boolean
  msg: string
  result?: {
    condominio: {
      id: number
      nome: string
      cep: string
      numero: string
      bloco?: string
      localidade: string
      uf: string
    }
    email_sindico: string
    expires_at: string
  }
}

export interface CondominioInfo {
  id: number
  nome: string
  cep: string
  numero: string
  bloco?: string
  localidade: string
  uf: string
}

export default function useRegister() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  // Registrar novo condomínio (Síndico)
  const registerCondominio = async (
    data: RegisterCondominioData
  ): Promise<RegisterCondominioResponse | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await api.post<RegisterCondominioResponse>(
        "/v1/auth/register-condominio",
        {
          nome: data.nome_sindico,
          email: data.email_sindico,
          senha: data.senha_sindico,
          cep: data.cep,
          nome_condominio: data.nome_condominio,
          numero: data.numero,
          bloco: data.bloco || null,
        }
      )

      if (response.data.error) {
        setError(response.data.msg)
        return null
      }

      return response.data
    } catch (err: any) {
      const msg =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        err.message ||
        "Erro ao criar condomínio. Tente novamente."
      setError(msg)
      return null
    } finally {
      setLoading(false)
    }
  }

  // Validar token de convite e obter info do condomínio
  const getInviteInfo = async (
    token: string
  ): Promise<{ condominio: CondominioInfo; email_sindico: string } | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await api.get<InviteInfoResponse>(`/v1/auth/invite-info/${token}`)

      if (response.data.error) {
        setError(response.data.msg)
        return null
      }

      if (!response.data.result) {
        setError("Token de convite inválido ou expirado")
        return null
      }

      return {
        condominio: response.data.result.condominio,
        email_sindico: response.data.result.email_sindico,
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        err.message ||
        "Token de convite inválido ou expirado"
      setError(msg)
      return null
    } finally {
      setLoading(false)
    }
  }

  // Registrar morador via token de convite
  const registerMorador = async (
    data: RegisterMoradorData
  ): Promise<RegisterMoradorResponse | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await api.post<RegisterMoradorResponse>(
        "/v1/auth/register-morador",
        {
          nome: data.nome,
          email: data.email,
          senha: data.senha,
          numero: data.numero,
          bloco: data.bloco,
          invite_token: data.invite_token,
        }
      )

      if (response.data.error) {
        setError(response.data.msg)
        return null
      }

      // Salvar token e redirecionar
      if (response.data.result?.api_token) {
        localStorage.setItem("api_token", response.data.result.api_token)
      }

      return response.data
    } catch (err: any) {
      const msg =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        err.message ||
        "Erro ao registrar. Tente novamente."
      setError(msg)
      return null
    } finally {
      setLoading(false)
    }
  }

  const clearError = () => setError(null)

  return {
    loading,
    error,
    registerCondominio,
    getInviteInfo,
    registerMorador,
    clearError,
  }
}
