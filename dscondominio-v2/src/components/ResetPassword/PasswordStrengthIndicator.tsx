import { PasswordStrength } from "../../hooks/useResetPassword";

interface PasswordStrengthIndicatorProps {
  strength: PasswordStrength;
}

const criteriaLabels = {
  length: "Mínimo 8 caracteres",
  uppercase: "Pelo menos 1 maiúscula",
  lowercase: "Pelo menos 1 minúscula",
  number: "Pelo menos 1 número",
  special: "Pelo menos 1 caractere especial (@$!%*?&#)",
};

const levelColors = {
  fraca: "bg-red-500",
  boa: "bg-yellow-500",
  otima: "bg-green-500",
};

const levelLabels = {
  fraca: "Fraca",
  boa: "Boa",
  otima: "Ótima",
};

export default function PasswordStrengthIndicator({ strength }: PasswordStrengthIndicatorProps) {
  const { level, criteria, score } = strength;

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Força da senha:{" "}
            <span className="capitalize text-brand-600 dark:text-brand-400">
              {levelLabels[level]}
            </span>
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {score}/5 critérios
          </span>
        </div>
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${levelColors[level]}`}
            style={{ width: `${(score / 5) * 100}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        {Object.entries(criteria).map(([key, met]) => (
          <div
            key={key}
            className={`flex items-center gap-1.5 ${
              met ? "text-success-600 dark:text-success-400" : "text-gray-400 dark:text-gray-500"
            }`}
          >
            <span className={met ? "text-success-500" : "text-gray-300 dark:text-gray-600"}>
              {met ? "✓" : "✗"}
            </span>
            <span className={met ? "line-through" : ""}>
              {criteriaLabels[key as keyof typeof criteriaLabels]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}