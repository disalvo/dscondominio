interface LimiteIndicatorProps {
  usado: number
  limite: number | null
  label: string
  unit?: string
}

export default function LimiteIndicator({ usado, limite, label, unit }: LimiteIndicatorProps) {
  if (limite === null) {
    return (
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-600 dark:text-gray-400">{label}</span>
          <span className="text-gray-800 dark:text-white/90">Ilimitado</span>
        </div>
        <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-800">
          <div className="h-2 rounded-full bg-green-500" style={{ width: "100%" }} />
        </div>
      </div>
    )
  }

  const percent = limite > 0 ? Math.min(Math.round((usado / limite) * 100), 100) : 0
  const usadoStr = unit ? `${usado} ${unit}` : usado
  const limiteStr = unit ? `${limite} ${unit}` : limite

  const barColor =
    percent >= 90 ? "bg-red-500" : percent >= 70 ? "bg-amber-500" : "bg-brand-500"

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600 dark:text-gray-400">{label}</span>
        <span className="text-gray-800 dark:text-white/90">
          {usadoStr} / {limiteStr}
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-800">
        <div className={`h-2 rounded-full ${barColor} transition-all`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
