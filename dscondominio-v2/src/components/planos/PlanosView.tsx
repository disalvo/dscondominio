import type { Plano } from "../../hooks/usePlanos"
import PlanoCard from "./PlanoCard"

interface PlanosViewProps {
  planos: Plano[]
  currentPlanoSlug?: string | null
  onAssinar: (plano: Plano) => void
  loading?: boolean
}

export default function PlanosView({ planos, currentPlanoSlug, onAssinar, loading }: PlanosViewProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-white/[0.03] animate-pulse"
          >
            <div className="h-6 w-24 bg-gray-200 rounded mb-4 dark:bg-gray-700" />
            <div className="h-10 w-32 bg-gray-200 rounded mb-6 dark:bg-gray-700" />
            <div className="space-y-3">
              <div className="h-4 w-full bg-gray-200 rounded dark:bg-gray-700" />
              <div className="h-4 w-3/4 bg-gray-200 rounded dark:bg-gray-700" />
              <div className="h-4 w-5/6 bg-gray-200 rounded dark:bg-gray-700" />
            </div>
            <div className="mt-6 h-10 w-full bg-gray-200 rounded-lg dark:bg-gray-700" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {planos.map((plano) => (
        <PlanoCard
          key={plano.id}
          plano={plano}
          isCurrent={currentPlanoSlug === plano.slug}
          onAction={onAssinar}
          actionLabel={currentPlanoSlug === plano.slug ? "Plano Atual" : "Assinar"}
        />
      ))}
    </div>
  )
}
