import { useNavigate } from "react-router"
import PageMeta from "../../components/common/PageMeta"
import PageBreadcrumb from "../../components/common/PageBreadCrumb"
import usePlanos from "../../hooks/usePlanos"
import PlanosView from "../../components/planos/PlanosView"
import { useAuthStore } from "../../stores/authStore"

export default function PlanosList() {
  const user = useAuthStore((s) => s.user)
  const { planos, loading, error } = usePlanos()
  const navigate = useNavigate()

  const podeContratar = user?.perfil === "A" || user?.perfil === "S"

  const handleAssinar = (plano: { id: number; slug: string }) => {
    if (!podeContratar) return
    navigate(`/assinatura/contratar/${plano.id}`)
  }

  return (
    <div>
      <PageMeta title="Planos | DSCondominio" description="Compare os planos disponíveis" />
      <PageBreadcrumb pageTitle="Planos" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6 lg:p-10">
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            Escolha o plano ideal para seu condomínio
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Compare os recursos e selecione o plano que melhor atende às necessidades do seu condomínio.
          </p>
        </div>

        {loading ? (
          <PlanosView planos={[]} onAssinar={handleAssinar} loading />
        ) : error ? (
          <div className="rounded-lg bg-error-50 p-4 text-sm text-error-500 dark:bg-error-500/10 dark:text-error-400">
            {error}
          </div>
        ) : planos.length === 0 ? (
          <div className="flex items-center justify-center p-10">
            <p className="text-gray-500">Nenhum plano disponível no momento.</p>
          </div>
        ) : (
          <PlanosView
            planos={planos}
            onAssinar={handleAssinar}
          />
        )}
      </div>
    </div>
  )
}
