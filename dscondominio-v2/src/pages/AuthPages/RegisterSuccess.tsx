import { useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { CopyIcon, ChevronLeftIcon, WhatsappIcon } from "../../icons"
import PageMeta from "../../components/common/PageMeta"
import AuthLayout from "./AuthPageLayout"
import Button from "../../components/ui/button/Button"
import toast from "react-hot-toast"

interface LocationState {
  inviteLink: string
  condominioNome: string
  email: string
}

export default function RegisterSuccess() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null

  const [copied, setCopied] = useState(false)

  // Se não vier state, redirecionar para login
  useEffect(() => {
    if (!state?.inviteLink) {
      navigate("/signin")
    }
  }, [state, navigate])

  if (!state?.inviteLink) {
    return null
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(state.inviteLink)
      setCopied(true)
      toast.success("Link copiado para área de transferência!")
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      toast.error("Não foi possível copiar o link")
    }
  }

  const shareViaWhatsApp = () => {
    const message = encodeURIComponent(
      `🏢 Olá, vizinho! Nosso condomínio agora usa o DSCondomínio para reservas de espaços e comunicados. Clique no link para entrar direto no nosso prédio: ${state.inviteLink}`
    )
    const whatsappUrl = `https://wa.me/?text=${message}`
    window.open(whatsappUrl, "_blank")
  }

  return (
    <>
      <PageMeta
        title="Cadastro Concluído - DSCondomínio"
        description="Seu condomínio foi criado com sucesso"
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
          
          <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto text-center">
            <div className="mb-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="mb-2 font-bold text-gray-800 text-title-md dark:text-white/90">
                Cadastro Concluído!
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Seu condomínio <strong>{state.condominioNome}</strong> foi criado com sucesso.
              </p>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Suas credenciais de administrador foram enviadas para: <strong>{state.email}</strong>
              </p>
            </div>

            {/* Link de Convite */}
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg mb-6">
              <h2 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                Link de Convite para Moradores
              </h2>
              <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                Compartilhe este link com os moradores para que eles possam se cadastrar no condomínio
              </p>
              
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  value={state.inviteLink}
                  className="w-full px-4 py-3 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg pr-12 text-gray-700 dark:text-gray-300"
                />
                <button
                  type="button"
                  onClick={copyToClipboard}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  title="Copiar link"
                >
                  {copied ? (
                    <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <CopyIcon className="size-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Ações */}
            <div className="space-y-3">
              <Button
                className="w-full"
                size="sm"
                variant="outline"
                onClick={copyToClipboard}
              >
                <CopyIcon className="size-5 mr-2" />
                Copiar Link
              </Button>
              
              <Button
                className="w-full"
                size="sm"
                variant="primary"
                onClick={shareViaWhatsApp}
              >
                <WhatsappIcon className="size-5 mr-2" />
                Compartilhar via WhatsApp
              </Button>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <Link
                  to="/signin"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400 font-medium"
                >
                  Clique aqui para fazer login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </AuthLayout>
    </>
  )
}
