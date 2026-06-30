import type { Criterio } from '../../hooks/useResetPassword'

interface PasswordStrengthIndicatorProps {
  forca: 'fraca' | 'boa' | 'otima'
  criterios: Criterio[]
}

const config = {
  fraca: { label: 'Fraca', barColor: 'bg-red-500', textColor: 'text-red-600', width: 'w-1/3' },
  boa: { label: 'Boa', barColor: 'bg-yellow-500', textColor: 'text-yellow-600', width: 'w-2/3' },
  otima: { label: 'Ótima', barColor: 'bg-green-500', textColor: 'text-green-600', width: 'w-full' },
} as const

export default function PasswordStrengthIndicator({ forca, criterios }: PasswordStrengthIndicatorProps) {
  const { label, barColor, textColor, width } = config[forca]

  return (
    <div className="mt-2 space-y-2" data-testid="password-strength">
      <div className="h-2 w-full rounded-full bg-gray-200">
        <div className={`h-2 rounded-full transition-all ${barColor} ${width}`} />
      </div>
      <p className={`text-sm font-medium ${textColor}`} data-testid="strength-label">
        {label}
      </p>
      <ul className="space-y-1">
        {criterios.map((criterio) => (
          <li
            key={criterio.label}
            className={`text-sm ${criterio.met ? 'text-green-600' : 'text-gray-400'}`}
          >
            {criterio.met ? '✓' : '✗'} {criterio.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
