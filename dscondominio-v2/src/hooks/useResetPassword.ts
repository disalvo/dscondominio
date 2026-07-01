import { useState, useCallback } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

export interface PasswordStrength {
  score: number;
  level: "fraca" | "boa" | "otima";
  criteria: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

export interface UseResetPasswordReturn {
  password: string;
  setPassword: (value: string) => void;
  confirmPassword: string;
  setConfirmPassword: (value: string) => void;
  strength: PasswordStrength;
  isSubmitting: boolean;
  error: string | null;
  success: boolean;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  resetForm: () => void;
}

export function useResetPassword(token: string | null): UseResetPasswordReturn {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const calculateStrength = useCallback((pwd: string): PasswordStrength => {
    const criteria = {
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      lowercase: /[a-z]/.test(pwd),
      number: /\d/.test(pwd),
      special: /[@$!%*?&#]/.test(pwd),
    };

    const score = Object.values(criteria).filter(Boolean).length;
    let level: PasswordStrength["level"] = "fraca";
    if (score === 5) level = "otima";
    else if (score >= 3) level = "boa";

    return { score, level, criteria };
  }, []);

  const strength = calculateStrength(password);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!token) {
        setError("Token de recuperação inválido ou ausente.");
        return;
      }

      if (strength.level !== "otima") {
        setError("A senha deve atender a todos os critérios de força.");
        return;
      }

      if (password !== confirmPassword) {
        setError("As senhas não coincidem.");
        return;
      }

      setIsSubmitting(true);

      try {
        await api.post("/api/v1/password/reset", { token, senha: password });
        setSuccess(true);
        toast.success("Senha redefinida com sucesso!");
        setTimeout(() => {
          window.location.href = "/signin";
        }, 2000);
      } catch (err: any) {
        const msg =
          err.response?.data?.msg ||
          err.response?.data?.message ||
          err.message ||
          "Erro ao redefinir senha. Tente novamente.";
        setError(msg);
        toast.error(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [token, password, confirmPassword, strength.level],
  );

  const resetForm = useCallback(() => {
    setPassword("");
    setConfirmPassword("");
    setError(null);
    setSuccess(false);
  }, []);

  return {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    strength,
    isSubmitting,
    error,
    success,
    handleSubmit,
    resetForm,
  };
}