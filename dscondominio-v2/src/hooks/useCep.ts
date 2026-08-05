import { useState } from "react"
import api from "../services/api"

export interface CepAddress {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  ibge: string
  gia: string
  ddd: string
  siafi: string
  erro?: boolean
}

export interface Address {
  cep: string
  street: string
  neighborhood: string
  city: string
  state: string
}

export default function useCep() {
  const [address, setAddress] = useState<Address | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCep = async (cep: string): Promise<Address | null> => {
    const cleanCep = cep.replace(/\D/g, "")
    if (cleanCep.length !== 8) {
      setError("CEP deve ter 8 dígitos")
      return null
    }

    setLoading(true)
    setError(null)

    try {
      // Usar ViaCEP (API pública)
      const response = await api.get<CepAddress>(`https://viacep.com.br/ws/${cleanCep}/json/`, {
        baseURL: '', // Override baseURL for external API
      })
      
      if (response.data.erro) {
        setError("CEP não encontrado")
        return null
      }

      const mappedAddress: Address = {
        cep: cleanCep,
        street: response.data.logradouro,
        neighborhood: response.data.bairro,
        city: response.data.localidade,
        state: response.data.uf,
      }

      setAddress(mappedAddress)
      return mappedAddress
    } catch (err) {
      setError("Erro ao buscar CEP. Tente novamente.")
      return null
    } finally {
      setLoading(false)
    }
  }

  const clear = () => {
    setAddress(null)
    setError(null)
  }

  return { address, loading, error, fetchCep, clear }
}
