import type { Assinatura } from "../../hooks/useAssinatura"
import LimiteIndicator from "./LimiteIndicator"

interface AssinaturaStatusProps {
  assinatura: Assinatura
  onUpgrade?: () => void
  onCancelar?: () => void
}

const statusLabels: Record<string, { label: string; color: string }> = {
  ativo: { label: "Ativo", color: "text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400" },
  inadimplente: { label: "Inadimplente", color: "text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400" },
  suspenso: { label: "Suspenso", color: "text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400" },
  cancelado: { label: "Cancelado", color: "text-gray-600 bg-gray-50 dark:bg-gray-500/10 dark:text-gray-400" },
  trial: { label: "Trial", color: "text-brand-600 bg-brand-50 dark:bg-brand-500/10 dark:text-brand-400" },
}

export default function AssinaturaStatus({ assinatura, onUpgrade, onCancelar }: AssinaturaStatusProps) {
  const statusInfo = statusLabels[assinatura.status] || statusLabels.cancelado

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-white/[0.03]">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            {assinatura.plano.nome}
          </h3>
          <div className="mt-1 flex items-center gap-2">
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
            {assinatura.proximo_vencimento && (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Vencimento: {assinatura.proximo_vencimento}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {onUpgrade && (
            <button
              onClick={onUpgrade}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600"
            >
              Fazer Upgrade
            </button>
          )}
          {onCancelar && assinatura.status !== "cancelado" && (
            <button
              onClick={onCancelar}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <LimiteIndicator
          label="Unidades"
          usado={0}
          limite={assinatura.limites.unidades}
        />
        <LimiteIndicator
          label="Documentos"
          usado={0}
          limite={assinatura.limites.documentos}
          unit="MB"
        />
        <LimiteIndicator
          label="Reservas"
          usado={0}
          limite={assinatura.limites.reservas}
        />
      </div>
    </div>
  )
}
