import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import PageMeta from "../../components/common/PageMeta"
import PageBreadcrumb from "../../components/common/PageBreadCrumb"
import AssinaturaStatusView from "../../components/assinatura/AssinaturaStatus"
import CancelarModal from "../../components/assinatura/CancelarModal"
import useAssinatura from "../../hooks/useAssinatura"
import usePlanos from "../../hooks/usePlanos"
import PlanosView from "../../components/planos/PlanosView"
import { useAuthStore } from "../../stores/authStore"

export default function AssinaturaStatusPage() {
  const user = useAuthStore((s) => s.user)
  const condominioId = user?.condominio_id || user?.condominioId
  const navigate = useNavigate()

  const { assinatura, loading, error, buscarStatus, cancelar, contratar } = useAssinatura()
  const { planos, loading: loadingPlanos } = usePlanos()

  const [showCancelModal, setShowCancelModal] = useState(false)
  const [canceling, setCanceling] = useState(false)

  useEffect(() => {
    if (condominioId) {
      buscarStatus(condominioId)
    }
  }, [condominioId, buscarStatus])

  const handleCancelar = async () => {
    setCanceling(true)
    const ok = await cancelar()
    setCanceling(false)
    if (ok) {
      setShowCancelModal(false)
      if (condominioId) buscarStatus(condominioId)
    }
  }

  const handleUpgrade = () => {
    navigate("/planos")
  }

  const handleAssinar = async (plano: { id: number }) => {
    const ok = await contratar(plano.id)
    if (ok && condominioId) {
      buscarStatus(condominioId)
    }
  }

  const isGratuito = assinatura?.plano?.slug === "gratuito"

  return (
    <div>
      <PageMeta title="Assinatura | DSCondominio" description="Gerencie sua assinatura" />
      <PageBreadcrumb pageTitle="Assinatura" />

      <div className="space-y-6">
        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-gray-500 text-center">Carregando assinatura...</p>
          </div>
        ) : error ? (
          <div className="rounded-lg bg-error-50 p-4 text-sm text-error-500 dark:bg-error-500/10 dark:text-error-400">
            {error}
          </div>
        ) : assinatura ? (
          <AssinaturaStatusView
            assinatura={assinatura}
            onUpgrade={isGratuito ? handleUpgrade : undefined}
            onCancelar={assinatura.status !== "cancelado" ? () => setShowCancelModal(true) : undefined}
          />
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-gray-500 text-center">
              Nenhuma assinatura encontrada. <button onClick={() => navigate("/planos")} className="text-brand-500 hover:underline">Ver planos</button>
            </p>
          </div>
        )}

        {isGratuito && (
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6 lg:p-10">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
              Planos Disponíveis
            </h3>
            <PlanosView
              planos={planos.filter((p) => p.slug !== "gratuito" && p.slug !== "administradora")}
              onAssinar={(plano) => handleAssinar(plano)}
              loading={loadingPlanos}
            />
          </div>
        )}
      </div>

      {showCancelModal && (
        <CancelarModal
          onConfirm={handleCancelar}
          onClose={() => setShowCancelModal(false)}
          loading={canceling}
        />
      )}
    </div>
  )
}
