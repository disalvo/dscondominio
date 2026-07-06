import { useState, useEffect } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { ChevronLeftIcon } from "../../icons"
import PageMeta from "../../components/common/PageMeta"
import AuthLayout from "./AuthPageLayout"
import Input from "../../components/form/input/InputField"
import Label from "../../components/form/Label"
import Button from "../../components/ui/button/Button"
import useRegister from "../../hooks/useRegister"
import toast from "react-hot-toast"

export default function RegisterMorador() {
  const navigate = useNavigate()
  const { token } = useParams<{ token: string }>()
  const { loading, error, getInviteInfo, registerMorador, clearError } = useRegister()

  // Form state
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")
  const [numero, setNumero] = useState("")
  const [bloco, setBloco] = useState("")

  // Condomínio info
  const [condominioInfo, setCondominioInfo] = useState<{
    condominio: { id: number; nome: string; cep: string; numero: string; bloco?: string; localidade: string; uf: string }
    email_sindico: string
  } | null>(null)

  // Validação de senha forte
  const [passwordErrors, setPasswordErrors] = useState<string[]>([])

  // Buscar info do condomínio ao carregar a página
  useEffect(() => {
    if (token) {
      loadInviteInfo()
    }
  }, [token])

  const loadInviteInfo = async () => {
    if (!token) return
    
    const info = await getInviteInfo(token)
    if (info) {
      setCondominioInfo(info)
    } else {
      toast.error("Token de convite inválido ou expirado")
      navigate("/signin")
    }
  }

  const validatePassword = (password: string): string[] => {
    const errors: string[] = []
    
    if (password.length < 8) errors.push("Mínimo 8 caracteres")
    if (!/[A-Z]/.test(password)) errors.push("Pelo menos 1 letra maiúscula")
    if (!/[a-z]/.test(password)) errors.push("Pelo menos 1 letra minúscula")
    if (!/[0-9]/.test(password)) errors.push("Pelo menos 1 número")
    if (!/[@$!%*?&#]/.test(password)) errors.push("Pelo menos 1 caractere especial (@$!%*?&#)")
    
    return errors
  }

  const handleSenhaChange = (value: string) => {
    setSenha(value)
    setPasswordErrors(validatePassword(value))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    // Validações
    if (senha !== confirmarSenha) {
      toast.error("As senhas não coincidem")
      return
    }

    if (passwordErrors.length > 0) {
      toast.error("A senha não atende aos requisitos de segurança")
      return
    }

    if (!token) {
      toast.error("Token de convite não encontrado")
      return
    }

    const result = await registerMorador({
      nome: nome.trim(),
      email: email.trim(),
      senha: senha,
      numero: numero.trim(),
      bloco: bloco.trim(),
      invite_token: token,
    })

    if (result) {
      toast.success("Cadastro realizado com sucesso! Redirecionando...")
      setTimeout(() => {
        navigate("/")
      }, 2000)
    }
  }

  const isFormValid = 
    nome &&
    email &&
    senha &&
    confirmarSenha &&
    numero &&
    bloco &&
    passwordErrors.length === 0 &&
    senha === confirmarSenha

  if (!token) {
    return (
      <AuthLayout>
        <div className="text-center py-10">
          <p className="text-red-600 dark:text-red-400">Token de convite não encontrado</p>
          <Link to="/signin" className="text-brand-500 hover:text-brand-600">
            Voltar para login
          </Link>
        </div>
      </AuthLayout>
    )
  }

  if (loading && !condominioInfo) {
    return (
      <AuthLayout>
        <div className="text-center py-10">
          <p>Validando token de convite...</p>
        </div>
      </AuthLayout>
    )
  }

  if (!condominioInfo) {
    return (
      <AuthLayout>
        <div className="text-center py-10">
          <p className="text-red-600 dark:text-red-400">Token de convite inválido ou expirado</p>
          <Link to="/signin" className="text-brand-500 hover:text-brand-600">
            Voltar para login
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <>
      <PageMeta
        title={`Cadastro - ${condominioInfo.condominio.nome} | DSCondomínio`}
        description={`Cadastre-se no condomínio ${condominioInfo.condominio.nome}`}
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
            <div className="mb-8 text-center">
              <h1 className="mb-2 font-bold text-gray-800 text-title-md dark:text-white/90">
                Seja Bem-Vindo!
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Você está se cadastrando no
              </p>
              <p className="text-lg font-semibold text-brand-600 dark:text-brand-400">
                {condominioInfo.condominio.nome}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {condominioInfo.condominio.localidade} - {condominioInfo.condominio.uf}
              </p>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Dados Pessoais */}
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <h2 className="mb-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Seus Dados
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <Label>
                      Nome Completo <span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="Maria Santos"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label>
                      Email <span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="email"
                      placeholder="maria@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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
                      value={senha}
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
                    {confirmarSenha && senha !== confirmarSenha && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        As senhas não coincidem
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Dados da Unidade */}
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <h2 className="mb-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Dados da Sua Unidade
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <Label>
                      Número <span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="101"
                      value={numero}
                      onChange={(e) => setNumero(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label>
                      Bloco <span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="A"
                      value={bloco}
                      onChange={(e) => setBloco(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Button
                  className="w-full"
                  size="sm"
                  disabled={loading || !isFormValid}
                >
                  {loading ? "Cadastrando..." : "Completar Cadastro"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </AuthLayout>
    </>
  )
}
