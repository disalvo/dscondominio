import { useState } from "react"
import PixQRCode from "./PixQRCode"

interface ContratacaoFormProps {
  planoNome: string
  planoPreco: number
  loading: boolean
  pixInfo: {
    encodedImage: string | null
    payload: string | null
    expirationDate: string | null
  } | null
  onConfirm: (consentimento: boolean) => void
}

export default function ContratacaoForm({
  planoNome,
  planoPreco,
  loading,
  pixInfo,
  onConfirm,
}: ContratacaoFormProps) {
  const [consentimento, setConsentimento] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!consentimento) return
    onConfirm(true)
  }

  const formatPreco = (preco: number) => {
    return preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  }

  if (pixInfo) {
    return <PixQRCode {...pixInfo} />
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Você está contratando o plano <strong className="text-gray-800 dark:text-white/90">{planoNome}</strong>
        </p>
        <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
          {formatPreco(planoPreco)}
          <span className="text-sm font-normal text-gray-500">/mês</span>
        </p>
      </div>

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={consentimento}
          onChange={(e) => setConsentimento(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-600"
        />
        <span className="text-sm text-gray-600 dark:text-gray-400">
          Autorizo a cobrança recorrente mensal no valor de {formatPreco(planoPreco)}
          através de PIX, conforme a legislação vigente (LGPD). Estou ciente de que
          posso cancelar a qualquer momento.
        </span>
      </label>

      <button
        type="submit"
        disabled={!consentimento || loading}
        className="w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 dark:bg-brand-500 dark:hover:bg-brand-600"
      >
        {loading ? "Contratando..." : "Confirmar e Pagar"}
      </button>
    </form>
  )
}
