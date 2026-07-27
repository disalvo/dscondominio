import type { Pagamento } from "../../hooks/usePagamentos"

interface PagamentosViewProps {
  items: Pagamento[]
  loading: boolean
  error: string | null
  page: number
  totalPages: number
  totalCount: number
  totalPagoPeriodo: number
  proximoVencimento: string | null
  filters: { status: string; data_inicio: string; data_fim: string }
  onChangeFilter: (key: string, value: string) => void
  onChangePage: (page: number) => void
  onRetry: () => void
}

const statusBadge: Record<string, { label: string; class: string }> = {
  PENDING: { label: "Pendente", class: "text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400" },
  RECEIVED: { label: "Recebido", class: "text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400" },
  OVERDUE: { label: "Vencido", class: "text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400" },
  REFUNDED: { label: "Estornado", class: "text-gray-600 bg-gray-50 dark:bg-gray-500/10 dark:text-gray-400" },
}

function formatValor(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

export default function PagamentosView({
  items,
  loading,
  error,
  page,
  totalPages,
  totalCount,
  totalPagoPeriodo,
  proximoVencimento,
  filters,
  onChangeFilter,
  onChangePage,
  onRetry,
}: PagamentosViewProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-white/[0.03]">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-gray-100 rounded animate-pulse dark:bg-gray-800" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-white/[0.03]">
        <p className="text-red-500 text-sm mb-4">{error}</p>
        <button
          onClick={onRetry}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  if (!items || items.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-white/[0.03]">
        <p className="text-gray-500 text-center">Nenhum pagamento registrado ainda</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-white/[0.03]">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm text-gray-500 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => onChangeFilter("status", e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            >
              <option value="">Todos</option>
              <option value="RECEIVED">Recebido</option>
              <option value="PENDING">Pendente</option>
              <option value="OVERDUE">Vencido</option>
              <option value="REFUNDED">Estornado</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Data Início</label>
            <input
              type="date"
              value={filters.data_inicio}
              onChange={(e) => onChangeFilter("data_inicio", e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Data Fim</label>
            <input
              type="date"
              value={filters.data_fim}
              onChange={(e) => onChangeFilter("data_fim", e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>
      </div>

      {totalCount > 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-white/[0.03]">
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-gray-500">Total Pago: </span>
              <strong className="text-gray-800 dark:text-white/90">{formatValor(totalPagoPeriodo)}</strong>
            </div>
            {proximoVencimento && (
              <div>
                <span className="text-gray-500">Próxima Cobrança: </span>
                <strong className="text-gray-800 dark:text-white/90">{proximoVencimento}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-white/[0.03]">
        <div className="overflow-x-auto">
          <table className="min-w-full hidden md:table">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data Vencimento</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data Pagamento</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Valor</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Forma</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => {
                const badge = statusBadge[p.status] || { label: p.status, class: "text-gray-600 bg-gray-50" }
                return (
                  <tr key={p.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3 text-sm text-gray-800 dark:text-white/90">{p.vencimento}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{p.data_pagamento || "-"}</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-800 dark:text-white/90 font-medium">{formatValor(p.valor)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{p.forma_pagamento}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.class}`}>
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-800">
          {items.map((p) => {
            const badge = statusBadge[p.status] || { label: p.status, class: "text-gray-600 bg-gray-50" }
            return (
              <div key={p.id} className="p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Vencimento</span>
                  <span className="text-sm text-gray-800 dark:text-white/90">{p.vencimento}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Pagamento</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">{p.data_pagamento || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Valor</span>
                  <span className="text-sm font-medium text-gray-800 dark:text-white/90">{formatValor(p.valor)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">{p.forma_pagamento}</span>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.class}`}>
                    {badge.label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700">
            <span className="text-sm text-gray-500">
              {totalCount} registro(s) — Página {page} de {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => onChangePage(page - 1)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-50 dark:border-gray-600"
              >
                Anterior
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => onChangePage(page + 1)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-50 dark:border-gray-600"
              >
                Próximo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
