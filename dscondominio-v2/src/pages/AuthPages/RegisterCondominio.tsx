import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router"
import { ChevronLeftIcon } from "../../icons"
import PageMeta from "../../components/common/PageMeta"
import AuthLayout from "./AuthPageLayout"
import Input from "../../components/form/input/InputField"
import Label from "../../components/form/Label"
import Button from "../../components/ui/button/Button"
import useCep from "../../hooks/useCep"
import useRegister from "../../hooks/useRegister"
import toast from "react-hot-toast"

export default function RegisterCondominio() {
  const navigate = useNavigate()
  const { address, loading: cepLoading, error: cepError, fetchCep, clear: clearCep } = useCep()
  const { loading: registerLoading, error: registerError, registerCondominio, clearError } = useRegister()

  // Form state - Síndico
  const [nomeSindico, setNomeSindico] = useState("")
  const [emailSindico, setEmailSindico] = useState("")
  const [senhaSindico, setSenhaSindico] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")

  // Form state - Condomínio
  const [cep, setCep] = useState("")
  const [nomeCondominio, setNomeCondominio] = useState("")
  const [numero, setNumero] = useState("")
  const [bloco, setBloco] = useState("")

  // Validação de senha forte
  const [passwordErrors, setPasswordErrors] = useState<string[]>([])

  // Preencher endereço automaticamente quando CEP for buscado
  useEffect(() => {
    if (address) {
      // O endereço é preenchido automaticamente, mas não precisamos fazer nada aqui
      // pois os campos de endereço não são editáveis (apenas CEP, número e bloco)
    }
  }, [address])

  const validatePassword = (password: string): string[] => {
    const errors: string[] = []
    
    if (password.length < 8) errors.push("Mínimo 8 caracteres")
    if (!/[A-Z]/.test(password)) errors.push("Pelo menos 1 letra maiúscula")
    if (!/[a-z]/.test(password)) errors.push("Pelo menos 1 letra minúscula")
    if (!/[0-9]/.test(password)) errors.push("Pelo menos 1 número")
    if (!/[@$!%*?&#]/.test(password)) errors.push("Pelo menos 1 caractere especial (@$!%*?&#)")
    
    return errors
  }

  const handleCepChange = async (value: string) => {
    const cleanValue = value.replace(/\D/g, "")
    setCep(cleanValue)
    
    if (cleanValue.length === 8) {
      await fetchCep(cleanValue)
    } else {
      clearCep()
    }
  }

  const handleSenhaChange = (value: string) => {
    setSenhaSindico(value)
    setPasswordErrors(validatePassword(value))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    // Validações
    if (senhaSindico !== confirmarSenha) {
      toast.error("As senhas não coincidem")
      return
    }

    if (passwordErrors.length > 0) {
      toast.error("A senha não atende aos requisitos de segurança")
      return
    }

    if (!address && cep.length === 8) {
      toast.error("CEP não encontrado. Verifique o número.")
      return
    }

    const result = await registerCondominio({
      nome_sindico: nomeSindico.trim(),
      email_sindico: emailSindico.trim(),
      senha_sindico: senhaSindico,
      cep: cep,
      nome_condominio: nomeCondominio.trim(),
      numero: numero.trim(),
      bloco: bloco.trim() || undefined,
    })

    if (result) {
      // Navegar para tela de sucesso com o invite_link
      navigate("/register-success", {
        state: {
          inviteLink: result.result?.invite_link || "",
          condominioNome: result.result?.condominio.nome || "",
          email: result.result?.usuario.email || "",
        },
      })
    }
  }

  const isFormValid = 
    nomeSindico &&
    emailSindico &&
    senhaSindico &&
    confirmarSenha &&
    cep.length === 8 &&
    nomeCondominio &&
    numero &&
    address !== null &&
    passwordErrors.length === 0 &&
    senhaSindico === confirmarSenha

  const formatCep = (value: string) => {
    return value.replace(/(\d{5})(\d{3})/, "$1-$2")
  }

  return (
    <>
      <PageMeta
        title="Criar Condomínio - DSCondomínio"
        description="Crie seu condomínio e comece a gerenciar seus moradores"
      />
      <AuthLayout>
        <div className="flex flex-col flex-1">
          <div className="w-full max-w-md pt-10 mx-auto">
            <Link
              to="/signin"
              className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            >
              <ChevronLeftIcon className="size-5" />
              Voltar para login
            </Link>
          </div>
          
          <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
            <div className="mb-8">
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

            <form onSubmit={handleSubmit} className="space-y-6">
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
                    <Input
                      type="text"
                      placeholder="João Silva"
                      value={nomeSindico}
                      onChange={(e) => setNomeSindico(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label>
                      Email <span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="email"
                      placeholder="joao@condominio.com.br"
                      value={emailSindico}
                      onChange={(e) => setEmailSindico(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label>
                      Senha <span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="password"
                      placeholder="Sua senha secreta"
                      value={senhaSindico}
                      onChange={(e) => handleSenhaChange(e.target.value)}
                      required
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
                    <Input
                      type="password"
                      placeholder="Confirme sua senha"
                      value={confirmarSenha}
                      onChange={(e) => setConfirmarSenha(e.target.value)}
                      required
                    />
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
                    <Input
                      type="text"
                      placeholder="00000-000"
                      value={formatCep(cep)}
                      onChange={(e) => handleCepChange(e.target.value.replace(/\D/g, ""))}
                      maxLength={9}
                      required
                    />
                    {cepLoading && <p className="mt-1 text-xs text-blue-600">Buscando endereço...</p>}
                    {cepError && <p className="mt-1 text-xs text-red-600">{cepError}</p>}
                    {address && (
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                        <p>{address.street}, {address.neighborhood}</p>
                        <p>{address.city} - {address.state}</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <Label>
                      Nome do Condomínio <span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="Edifício Solar das Flores"
                      value={nomeCondominio}
                      onChange={(e) => setNomeCondominio(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label>
                      Número <span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="123"
                      value={numero}
                      onChange={(e) => setNumero(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label>Bloco / Complemento</Label>
                    <Input
                      type="text"
                      placeholder="Bloco A (opcional)"
                      value={bloco}
                      onChange={(e) => setBloco(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Button
                  className="w-full"
                  size="sm"
                  disabled={registerLoading || !isFormValid}
                >
                  {registerLoading ? "Criando..." : "Criar Condomínio e Gerar Link de Convite"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </AuthLayout>
    </>
  )
}
