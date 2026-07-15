import { useState, useEffect } from "react"
import { CopyIcon } from "../../icons"
import toast from "react-hot-toast"

interface PixQRCodeProps {
  encodedImage: string | null
  payload: string | null
  expirationDate: string | null
}

export default function PixQRCode({ encodedImage, payload, expirationDate }: PixQRCodeProps) {
  const [timeLeft, setTimeLeft] = useState<string>("")

  useEffect(() => {
    if (!expirationDate) return

    const updateTimer = () => {
      const now = new Date()
      const exp = new Date(expirationDate)
      const diff = exp.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeLeft("Expirado")
        return
      }

      const minutes = Math.floor(diff / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setTimeLeft(`${minutes}:${seconds.toString().padStart(2, "0")}`)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [expirationDate])

  const handleCopy = async () => {
    if (!payload) return
    try {
      await navigator.clipboard.writeText(payload)
      toast.success("Código PIX copiado!")
    } catch {
      toast.error("Erro ao copiar.")
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-6">
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Pagamento via PIX
      </h4>
      <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
        Escaneie o QR Code abaixo ou copie o código PIX para pagar
      </p>

      {encodedImage && (
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
          <img
            src={`data:image/png;base64,${encodedImage}`}
            alt="QR Code PIX"
            className="w-48 h-48"
          />
        </div>
      )}

      {expirationDate && (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Vencimento em: <span className="font-semibold text-gray-800 dark:text-white/90">{timeLeft}</span>
        </div>
      )}

      {payload && (
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600"
        >
          <CopyIcon className="h-4 w-4" />
          Copiar Código PIX
        </button>
      )}
    </div>
  )
}
