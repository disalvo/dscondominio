interface CancelarModalProps {
  onConfirm: () => void
  onClose: () => void
  loading?: boolean
}

export default function CancelarModal({ onConfirm, onClose, loading }: CancelarModalProps) {
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-900">
        <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
          Cancelar Assinatura
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Tem certeza que deseja cancelar sua assinatura? Ao cancelar, seu condomínio
          será bloqueado e você perderá acesso aos recursos do plano atual.
        </p>
        <div className="flex items-center gap-3">
          <button
            onClick={onConfirm}
            disabled={loading}
            className="rounded-lg bg-red-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
          >
            {loading ? "Cancelando..." : "Sim, Cancelar"}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Não, Manter
          </button>
        </div>
      </div>
    </div>
  )
}
