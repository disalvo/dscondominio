import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useResetPassword } from '../../hooks/useResetPassword'
import ResetPasswordView from '../../components/ResetPassword/ResetPasswordView'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const {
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
  } = useResetPassword()

  useEffect(() => {
    if (success) {
      toast.success('Senha redefinida com sucesso!')
      navigate('/login')
    }
  }, [success, navigate])

  return (
    <ResetPasswordView
      control={control}
      criterios={criterios}
      forca={forca}
      confirmError={confirmError}
      canSubmit={canSubmit}
      onSubmit={onSubmit}
      loading={loading}
      token={token}
      submitError={submitError}
    />
  )
}
