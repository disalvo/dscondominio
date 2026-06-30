import { Controller } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import PasswordStrengthIndicator from './PasswordStrengthIndicator'
import type { FormData, Criterio } from '../../hooks/useResetPassword'

interface ResetPasswordViewProps {
  control: Control<FormData>
  criterios: Criterio[]
  forca: 'fraca' | 'boa' | 'otima'
  confirmError: string | undefined
  canSubmit: boolean
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>
  loading: boolean
  token: string | null
  submitError: string | null
}

export default function ResetPasswordView({
  control,
  criterios,
  forca,
  confirmError,
  canSubmit,
  onSubmit,
  loading,
  token,
  submitError,
}: ResetPasswordViewProps) {
  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md text-center">
          <h1 className="mb-4 text-2xl font-bold text-gray-800">Link inválido</h1>
          <p className="text-gray-600">
            Token de redefinição não encontrado. Solicite um novo link de redefinição de senha.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h1 className="mb-6 text-2xl font-bold text-gray-800">Redefinir senha</h1>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="senha" className="mb-1 block text-sm font-medium text-gray-700">
              Nova senha
            </label>
            <Controller
              control={control}
              name="senha"
              render={({ field }) => (
                <input
                  {...field}
                  id="senha"
                  type="password"
                  placeholder="Nova senha"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              )}
            />
            <PasswordStrengthIndicator forca={forca} criterios={criterios} />
          </div>

          <div>
            <label htmlFor="confirmacao" className="mb-1 block text-sm font-medium text-gray-700">
              Confirmar nova senha
            </label>
            <Controller
              control={control}
              name="confirmacao"
              render={({ field }) => (
                <input
                  {...field}
                  id="confirmacao"
                  type="password"
                  placeholder="Confirmar nova senha"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              )}
            />
            {confirmError && (
              <p className="mt-1 text-sm text-red-600" data-testid="confirm-error">
                {confirmError}
              </p>
            )}
          </div>

          {submitError && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600" data-testid="submit-error">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit || loading}
            className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Redefinindo...' : 'Redefinir senha'}
          </button>
        </form>
      </div>
    </div>
  )
}
