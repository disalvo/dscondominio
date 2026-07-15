import { Link } from "react-router"
import { useUpgradeBannerStore } from "../../stores/upgradeBannerStore"
import { CloseIcon } from "../../icons"

export default function UpgradeBanner() {
  const { dismissed, dismiss } = useUpgradeBannerStore()

  if (dismissed) return null

  return (
    <div className="relative mb-6 rounded-2xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-500/20 dark:bg-brand-500/10">
      <button
        onClick={dismiss}
        className="absolute top-3 right-3 text-brand-500 hover:text-brand-600"
        aria-label="Fechar"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:pr-8">
        <div className="flex-1">
          <p className="text-sm font-medium text-brand-800 dark:text-brand-300">
            Seu condomínio está no plano Gratuito
          </p>
          <p className="text-sm text-brand-600 dark:text-brand-400">
            Faça upgrade para acessar recursos exclusivos.
          </p>
        </div>
        <Link
          to="/planos"
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 shrink-0"
        >
          Ver Planos
        </Link>
      </div>
    </div>
  )
}
