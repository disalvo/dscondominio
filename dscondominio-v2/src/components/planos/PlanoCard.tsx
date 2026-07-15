import type { Plano } from "../../hooks/usePlanos"
import { CheckCircleIcon } from "../../icons"

interface PlanoCardProps {
  plano: Plano
  onAction: (plano: Plano) => void
  actionLabel: string
  isCurrent?: boolean
}

export default function PlanoCard({ plano, onAction, actionLabel, isCurrent }: PlanoCardProps) {
  const isGratuito = plano.slug === "gratuito"
  const isAdministradora = plano.slug === "administradora"

  const formatPreco = (preco: number) => {
    return preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  }

  return (
    <div
      className={`rounded-2xl border p-6 flex flex-col ${
        isCurrent
          ? "border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 bg-white dark:border-gray-700 dark:bg-white/[0.03]"
      }`}
    >
      {isCurrent && (
        <span className="mb-3 inline-block rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white w-max">
          Plano Atual
        </span>
      )}
      <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">{plano.nome}</h3>
      {!isAdministradora && (
        <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
          {isGratuito ? "Grátis" : formatPreco(plano.preco)}
          {!isGratuito && <span className="text-sm font-normal text-gray-500">/mês</span>}
        </p>
      )}
      {isAdministradora && (
        <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">
          Sob consulta
        </p>
      )}
      <ul className="mt-6 space-y-3 flex-1">
        {plano.limite_unidades !== null && (
          <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
            <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
            Até {plano.limite_unidades} {plano.limite_unidades === 1 ? "unidade" : "unidades"}
          </li>
        )}
        {plano.limite_armazenamento_mb !== null && (
          <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
            <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
            Até {plano.limite_armazenamento_mb}MB de armazenamento
          </li>
        )}
        {plano.limite_reservas_mes !== null && (
          <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
            <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
            Até {plano.limite_reservas_mes} reservas/mês
          </li>
        )}
        {plano.recursos?.map((recurso, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
            <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
            {recurso}
          </li>
        ))}
      </ul>
      {!isAdministradora && (
        <button
          onClick={() => onAction(plano)}
          disabled={isCurrent}
          className={`mt-6 w-full rounded-lg px-4 py-2.5 text-sm font-medium transition ${
            isCurrent
              ? "bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500"
              : "bg-brand-500 text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600"
          }`}
        >
          {actionLabel}
        </button>
      )}
      {isAdministradora && (
        <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Entre em contato para contratar
        </div>
      )}
    </div>
  )
}
