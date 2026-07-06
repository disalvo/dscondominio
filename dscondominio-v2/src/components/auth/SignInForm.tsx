import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";
import { useAuthStore } from "../../stores/authStore";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [unidades, setUnidades] = useState<{ id: number; unidade: string; bloco?: string }[] | null>(null);
  const [selectedUnidade, setSelectedUnidade] = useState<number | "">("");

  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const result = await login(email, password, selectedUnidade !== "" ? selectedUnidade : undefined);

      if ("requiresUnitSelection" in result) {
        setUnidades(result.unidades);
        setError("Aviso: Selecione a unidade que deseja efetuar o login.");
      } else {
        navigate("/");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.msg || err.response?.data?.message || err.message || "Credenciais inválidas. Verifique seu email e senha."
      );
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Back to dashboard
        </Link>
      </div>
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Acesso Restrito
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Digite seu email e senha cadastrados.
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">

                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                    {error}
                  </div>
                )}

                <div>
                  <Label>
                    Email <span className="text-error-500">*</span>{" "}
                  </Label>
                  <Input
                    type="email"
                    placeholder="voce@condominio.com.br"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={unidades !== null}
                  />
                </div>
                <div>
                  <Label>
                    Senha <span className="text-error-500">*</span>{" "}
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Sua senha secreta"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={unidades !== null}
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

                {unidades !== null && (
                  <div>
                    <Label>
                      Unidade <span className="text-error-500">*</span>{" "}
                    </Label>
                    <select
                      value={selectedUnidade}
                      onChange={(e) => setSelectedUnidade(Number(e.target.value))}
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800"
                      required
                    >
                      <option value="" disabled>-- Selecione a Unidade --</option>
                      {unidades.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.unidade}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox checked={isChecked} onChange={setIsChecked} />
                    <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                      Manter logado
                    </span>
                  </div>
                  <Link
                  to="/forgot-password"
                  className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                  >
                  Esqueceu a senha?
                  </Link>
                  </div>
                  <div className="mt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Novo por aqui?{" "}
                    <Link
                      to="/register-condominio"
                      className="text-brand-500 hover:text-brand-600 dark:text-brand-400 font-medium"
                    >
                      Crie seu condomínio
                    </Link>
                  </p>
                </div>
                <div>
                  <Button className="w-full" size="sm" disabled={isLoading}>
                    {isLoading ? "Entrando..." : "Entrar"}
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                Dúvidas sobre o acesso? {""}
                <Link
                  to="#"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Fale com a administração
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
