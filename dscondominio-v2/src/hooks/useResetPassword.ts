import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import api from '../services/api'

export interface FormData {
  senha: string
  confirmacao: string
}

export interface Criterio {
  label: string
  met: boolean
}

export function useResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const { control, watch, handleSubmit } = useForm<FormData>({
    defaultValues: { senha: '', confirmacao: '' },
  })

  const senha = watch('senha')
  const confirmacao = watch('confirmacao')

  const criterios = useMemo<Criterio[]>(() => [
    { label: 'Mín. 8 caracteres', met: senha.length >= 8 },
    { label: 'Pelo menos 1 letra maiúscula', met: /[A-Z]/.test(senha) },
    { label: 'Pelo menos 1 letra minúscula', met: /[a-z]/.test(senha) },
    { label: 'Pelo menos 1 número', met: /\d/.test(senha) },
    { label: 'Pelo menos 1 caractere especial (@$!%*?&#)', met: /[@$!%*?&#]/.test(senha) },
  ], [senha])

  const forca = useMemo<'fraca' | 'boa' | 'otima'>(() => {
    const metCount = criterios.filter(c => c.met).length
    if (metCount === criterios.length) return 'otima'
    if (metCount >= 3) return 'boa'
    return 'fraca'
  }, [criterios])

  const confirmError = useMemo(() => {
    if (!senha || !confirmacao) return undefined
    return senha !== confirmacao ? 'As senhas não coincidem' : undefined
  }, [senha, confirmacao])

  const canSubmit = forca === 'otima' && !!senha && !!confirmacao && senha === confirmacao

  const onSubmit = useMemo(
    () => handleSubmit(async (data: FormData) => {
      if (!token) return
      setLoading(true)
      setSubmitError(null)
      try {
        await api.post('/password/reset', { token, senha: data.senha })
        setSuccess(true)
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { msg?: string } } }
        const msg = axiosErr.response?.data?.msg || 'Erro ao redefinir senha. Tente novamente.'
        setSubmitError(msg)
      } finally {
        setLoading(false)
      }
    }),
    [token, handleSubmit],
  )

  return {
    control,
    criterios,
    forca,
    confirmError,
    canSubmit,
    onSubmit,
    loading,
    token,
    submitError,
    success,
  }
}
