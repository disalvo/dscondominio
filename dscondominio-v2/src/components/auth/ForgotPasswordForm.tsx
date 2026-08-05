import { useState } from "react";
import { Link } from "react-router";
import { MailIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { useForgotPassword } from "../../hooks/useForgotPassword";

export default function ForgotPasswordForm() {
  const {
    email,
    setEmail,
    isSubmitting,
    error,
    success,
    handleSubmit,
  } = useForgotPassword();

  const [showEmail] = useState(true);

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
          <MailIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-2">
          Email enviado!
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
          Se o e-mail existir na base, você receberá um link para criar uma nova senha.
          Verifique sua caixa de entrada (e spam).
        </p>
        <Button variant="primary" onClick={() => window.location.href = "/signin"}>
          Voltar para o login
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <Link to="/" className="flex justify-center mb-4">
              <img
                className="dark:hidden"
                src="/images/logo/logo-light.png"
                alt="DSCondominio"
                width={300}
                height={40}
              />
              <img
                className="hidden dark:block"
                src="/images/logo/logo-dark.png"
                alt="DSCondominio"
                width={300}
                height={40}
              />
            </Link>
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Recuperar senha
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Digite seu email para receber o link de redefinição.
            </p>
          </div>
          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="mb-6 p-3 rounded-md bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div>
                <Label htmlFor="email">
                  Email <span className="text-error-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isSubmitting || !showEmail}
                  autoComplete="email"
                />
              </div>

              <div>
                <Button className="w-full" size="sm" disabled={isSubmitting}>
                  {isSubmitting ? "Enviando..." : "Enviar link de redefinição"}
                </Button>
              </div>
            </div>

            <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
              Lembra da senha?{" "}
              <Link to="/signin" className="text-brand-500 hover:text-brand-600 dark:text-brand-400">
                Fazer login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}