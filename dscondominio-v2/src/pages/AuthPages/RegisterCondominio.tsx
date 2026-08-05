import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"
import { useForm, Controller } from "react-hook-form"
import PageMeta from "../../components/common/PageMeta"
import AuthLayout from "./AuthPageLayout"
import Input from "../../components/form/input/InputField"
import Label from "../../components/form/Label"
import Button from "../../components/ui/button/Button"
import useCep from "../../hooks/useCep"
import useRegister from "../../hooks/useRegister"
import toast from "react-hot-toast"

interface FormValues {
  nomeSindico: string
  emailSindico: string
  senhaSindico: string
  confirmarSenha: string
  cep: string
  nomeCondominio: string
  numero: string
  bloco: string
}

export default function RegisterCondominio() {
  const navigate = useNavigate()
  const { address, loading: cepLoading, error: cepError, fetchCep, clear: clearCep } = useCep()
  const { loading: registerLoading, error: registerError, registerCondominio, clearError } = useRegister()

  const {
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      nomeSindico: "",
      emailSindico: "",
      senhaSindico: "",
      confirmarSenha: "",
      cep: "",
      nomeCondominio: "",
      numero: "",
      bloco: "",
    },
  })

  const [passwordErrors, setPasswordErrors] = useState<string[]>([])

  // Watch senha for live strength validation
  const senhaSindico = watch("senhaSindico")
  const confirmarSenha = watch("confirmarSenha")
  const cep = watch("cep")

  useEffect(() => {
    setPasswordErrors(validatePassword(senhaSindico || ""))
  }, [senhaSindico])

  // Auto-fetch CEP when 8 digits typed
  useEffect(() => {
    const cleanCep = (cep || "").replace(/\D/g, "")
    if (cleanCep.length === 8) {
      fetchCep(cleanCep)
    } else if (cleanCep.length === 0) {
      clearCep()
    }
  }, [cep])

  const validatePassword = (password: string): string[] => {
    const errs: string[] = []
    if (!password) return errs
    if (password.length < 8) errs.push("Mínimo 8 caracteres")
    if (!/[A-Z]/.test(password)) errs.push("Pelo menos 1 letra maiúscula")
    if (!/[a-z]/.test(password)) errs.push("Pelo menos 1 letra minúscula")
    if (!/[0-9]/.test(password)) errs.push("Pelo menos 1 número")
    if (!/[@$!%*?&#]/.test(password)) errs.push("Pelo menos 1 caractere especial (@$!%*?&#)")
    return errs
  }

  const formatCep = (value: string) => {
    const clean = value.replace(/\D/g, "")
    if (clean.length <= 5) return clean
    return clean.replace(/(\d{5})(\d{1,3})/, "$1-$2")
  }

  const onSubmit = async (data: FormValues) => {
    clearError()

    if (passwordErrors.length > 0) {
      toast.error("A senha não atende aos requisitos de segurança")
      return
    }

    const cleanCep = data.cep.replace(/\D/g, "")
    if (!address && cleanCep.length === 8) {
      toast.error("CEP não encontrado. Verifique o número.")
      return
    }

    if (data.senhaSindico !== data.confirmarSenha) {
      setError("confirmarSenha", { message: "As senhas não coincidem" })
      return
    }

    const result = await registerCondominio({
      nome_sindico: data.nomeSindico.trim(),
      email_sindico: data.emailSindico.trim(),
      senha_sindico: data.senhaSindico,
      cep: cleanCep,
      nome_condominio: data.nomeCondominio.trim(),
      numero: data.numero.trim(),
      bloco: data.bloco.trim() || undefined,
    })

    if (result) {
      navigate("/register-success", {
        state: {
          inviteLink: result.result?.invite_link || "",
          condominioNome: result.result?.condominio.nome || "",
          email: result.result?.usuario.email || "",
        },
      })
    }
  }

  return (
    <>
      <PageMeta
        title="Criar Condomínio - DSCondomínio"
        description="Crie seu condomínio e comece a gerenciar seus moradores"
      />
      <AuthLayout>
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="flex flex-col flex-1 w-full max-w-md mx-auto">
            <div className="my-auto py-8">
              <div className="mb-8">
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
              <h1 className="mb-2 font-bold text-gray-800 text-title-md dark:text-white/90">
                Criar Novo Condomínio
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Preencha os dados para criar sua conta de administrador e seu condomínio
              </p>
            </div>

            {registerError && (
              <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-md text-sm">
                {registerError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Seção: Dados do Síndico */}
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <h2 className="mb-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Dados do Administrador (Síndico)
                </h2>

                <div className="space-y-4">
                  <div>
                    <Label>
                      Nome Completo <span className="text-error-500">*</span>
                    </Label>
                    <Controller
                      name="nomeSindico"
                      control={control}
                      rules={{ required: "Nome é obrigatório" }}
                      render={({ field }) => (
                        <Input
                          type="text"
                          placeholder="João Silva"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    />
                    {errors.nomeSindico && (
                      <p className="mt-1 text-xs text-red-500">{errors.nomeSindico.message}</p>
                    )}
                  </div>

                  <div>
                    <Label>
                      Email <span className="text-error-500">*</span>
                    </Label>
                    <Controller
                      name="emailSindico"
                      control={control}
                      rules={{
                        required: "Email é obrigatório",
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: "Email inválido",
                        },
                      }}
                      render={({ field }) => (
                        <Input
                          type="email"
                          placeholder="joao@condominio.com.br"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    />
                    {errors.emailSindico && (
                      <p className="mt-1 text-xs text-red-500">{errors.emailSindico.message}</p>
                    )}
                  </div>

                  <div>
                    <Label>
                      Senha <span className="text-error-500">*</span>
                    </Label>
                    <Controller
                      name="senhaSindico"
                      control={control}
                      rules={{ required: "Senha é obrigatória" }}
                      render={({ field }) => (
                        <Input
                          type="password"
                          placeholder="Sua senha secreta"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    />
                    {passwordErrors.length > 0 && (
                      <ul className="mt-1 text-xs text-amber-600 dark:text-amber-400 list-disc list-inside">
                        {passwordErrors.map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <Label>
                      Confirmar Senha <span className="text-error-500">*</span>
                    </Label>
                    <Controller
                      name="confirmarSenha"
                      control={control}
                      rules={{ required: "Confirmação de senha é obrigatória" }}
                      render={({ field }) => (
                        <Input
                          type="password"
                          placeholder="Confirme sua senha"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    />
                    {errors.confirmarSenha && (
                      <p className="mt-1 text-xs text-red-500">{errors.confirmarSenha.message}</p>
                    )}
                    {confirmarSenha && senhaSindico !== confirmarSenha && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        As senhas não coincidem
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Seção: Dados do Condomínio */}
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <h2 className="mb-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Dados do Condomínio
                </h2>

                <div className="space-y-4">
                  <div>
                    <Label>
                      CEP <span className="text-error-500">*</span>
                    </Label>
                    <Controller
                      name="cep"
                      control={control}
                      rules={{
                        required: "CEP é obrigatório",
                        pattern: {
                          value: /^\d{5}-?\d{3}$/,
                          message: "CEP deve ter 8 dígitos",
                        },
                      }}
                      render={({ field }) => (
                        <Input
                          type="text"
                          placeholder="00000-000"
                          value={formatCep(field.value)}
                          onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ""))}
                          onBlur={field.onBlur}
                          maxLength={9}
                        />
                      )}
                    />
                    {cepLoading && <p className="mt-1 text-xs text-blue-600">Buscando endereço...</p>}
                    {cepError && <p className="mt-1 text-xs text-red-600">{cepError}</p>}
                    {address && (
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                        <p>{address.street}, {address.neighborhood}</p>
                        <p>{address.city} - {address.state}</p>
                      </div>
                    )}
                    {errors.cep && (
                      <p className="mt-1 text-xs text-red-500">{errors.cep.message}</p>
                    )}
                  </div>

                  <div>
                    <Label>
                      Nome do Condomínio <span className="text-error-500">*</span>
                    </Label>
                    <Controller
                      name="nomeCondominio"
                      control={control}
                      rules={{ required: "Nome do condomínio é obrigatório" }}
                      render={({ field }) => (
                        <Input
                          type="text"
                          placeholder="Edifício Solar das Flores"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    />
                    {errors.nomeCondominio && (
                      <p className="mt-1 text-xs text-red-500">{errors.nomeCondominio.message}</p>
                    )}
                  </div>

                  <div>
                    <Label>
                      Número <span className="text-error-500">*</span>
                    </Label>
                    <Controller
                      name="numero"
                      control={control}
                      rules={{ required: "Número é obrigatório" }}
                      render={({ field }) => (
                        <Input
                          type="text"
                          placeholder="123"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    />
                    {errors.numero && (
                      <p className="mt-1 text-xs text-red-500">{errors.numero.message}</p>
                    )}
                  </div>

                  <div>
                    <Label>Bloco / Complemento</Label>
                    <Controller
                      name="bloco"
                      control={control}
                      render={({ field }) => (
                        <Input
                          type="text"
                          placeholder="Bloco A (opcional)"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Button
                  className="w-full"
                  size="sm"
                  disabled={registerLoading}
                >
                  {registerLoading ? "Criando..." : "Criar Condomínio e Gerar Link de Convite"}
                </Button>
              </div>
            </form>
            </div>
          </div>
        </div>
      </AuthLayout>
    </>
  )
}
