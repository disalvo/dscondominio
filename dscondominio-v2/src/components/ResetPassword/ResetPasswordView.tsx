import { useState } from "react";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { useResetPassword } from "../../hooks/useResetPassword";
import PasswordStrengthIndicator from "./PasswordStrengthIndicator";

interface ResetPasswordViewProps {
  token: string | null;
}

export default function ResetPasswordView({ token }: ResetPasswordViewProps) {
  const {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    strength,
    isSubmitting,
    error,
    success,
    handleSubmit,
  } = useResetPassword(token);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-2">
          Senha redefinida com sucesso!
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Redirecionando para a página de login...
        </p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-2">
          Link inválido ou expirado
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
          Este link de recuperação de senha é inválido ou expirou. Solicite um novo link na página de login.
        </p>
        <Button variant="primary" onClick={() => window.location.href = "/signin"}>
          Voltar para o login
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="mb-6 p-3 rounded-md bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-6">
        <div>
          <Label>
            Nova Senha <span className="text-error-500">*</span>
          </Label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Nova senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isSubmitting}
              autoComplete="new-password"
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
            >
              {showPassword ? (
                <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
              ) : (
                <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
              )}
            </span>
          </div>
        </div>

        <PasswordStrengthIndicator strength={strength} />

        <div>
          <Label>
            Confirmar Nova Senha <span className="text-error-500">*</span>
          </Label>
          <div className="relative">
            <Input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirme a nova senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={isSubmitting}
              autoComplete="new-password"
              error={!!confirmPassword && password !== confirmPassword}
            />
            <span
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
            >
              {showConfirmPassword ? (
                <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
              ) : (
                <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
              )}
            </span>
          </div>
          {confirmPassword && password !== confirmPassword && (
            <p className="mt-1.5 text-xs text-error-500 dark:text-error-400">
              As senhas não coincidem
            </p>
          )}
        </div>

        <div>
          <Button
            className="w-full"
            size="sm"
            disabled={isSubmitting || strength.level !== "otima" || password !== confirmPassword}
          >
            {isSubmitting ? "Redefinindo..." : "Redefinir Senha"}
          </Button>
        </div>
      </div>

      <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
        Lembra da senha?{" "}
        <a href="/signin" className="text-brand-500 hover:text-brand-600 dark:text-brand-400">
          Fazer login
        </a>
      </p>
    </form>
  );
}