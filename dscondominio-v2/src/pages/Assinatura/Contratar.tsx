import { useEffect } from "react"
import { useParams, useNavigate } from "react-router"
import PageMeta from "../../components/common/PageMeta"
import PageBreadcrumb from "../../components/common/PageBreadCrumb"
import ContratacaoForm from "../../components/assinatura/ContratacaoForm"
import useAssinatura from "../../hooks/useAssinatura"
import usePlanos from "../../hooks/usePlanos"
import { useAuthStore } from "../../stores/authStore"

export default function Contratar() {
  const { planoId } = useParams<{ planoId: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const condominioId = user?.condominio_id || user?.condominioId

  const { loading, pixInfo, contratar, pollingStatus } = useAssinatura()
  const { planos } = usePlanos()

  const plano = planos.find((p) => p.id === Number(planoId))

  useEffect(() => {
    if (!plano && planos.length > 0 && !planoId) {
      navigate("/planos")
    }
  }, [plano, planos, planoId, navigate])

  const handleConfirm = async () => {
    if (!planoId) return
    const ok = await contratar(Number(planoId))
    if (ok && condominioId) {
      pollingStatus(condominioId, () => {
        navigate("/assinatura")
      })
    }
  }

  if (!plano) {
    if (planos.length > 0) {
      return (
        <div>
          <PageMeta title="Contratar | DSCondominio" description="Plano não encontrado" />
          <div className="rounded-2xl border border-gray-200 bg-white p-10 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-gray-500 text-center">Plano não encontrado.</p>
          </div>
        </div>
      )
    }
    return (
      <div>
        <PageMeta title="Contratar | DSCondominio" description="Carregando..." />
        <div className="rounded-2xl border border-gray-200 bg-white p-10 dark:border-gray-800 dark:bg-white/[0.03]">
          <p className="text-gray-500 text-center">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageMeta title="Contratar Plano | DSCondominio" description="Confirme a contratação do plano" />
      <PageBreadcrumb pageTitle="Contratar Plano" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6 lg:p-10 max-w-lg mx-auto">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-6">
          Confirmar Contratação
        </h3>

        <ContratacaoForm
          planoNome={plano.nome}
          planoPreco={plano.preco}
          loading={loading}
          pixInfo={pixInfo}
          onConfirm={handleConfirm}
        />
      </div>
    </div>
  )
}
