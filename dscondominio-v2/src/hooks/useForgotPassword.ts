import { useState, useCallback } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

export interface UseForgotPasswordReturn {
  email: string;
  setEmail: (value: string) => void;
  isSubmitting: boolean;
  error: string | null;
  success: boolean;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  resetForm: () => void;
}

export function useForgotPassword(): UseForgotPasswordReturn {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!email.trim()) {
        setError("O email é obrigatório.");
        return;
      }

      setIsSubmitting(true);

      try {
        await api.post("/api/v1/password/forgot", { email });
        setSuccess(true);
        toast.success(
          "Se o e-mail existir na base, você receberá um link para criar uma nova senha."
        );
      } catch (err: any) {
        const msg =
          err.response?.data?.msg ||
          err.response?.data?.message ||
          err.message ||
          "Erro ao solicitar redefinição de senha. Tente novamente.";
        setError(msg);
        toast.error(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [email]
  );

  const resetForm = useCallback(() => {
    setEmail("");
    setError(null);
    setSuccess(false);
  }, []);

  return {
    email,
    setEmail,
    isSubmitting,
    error,
    success,
    handleSubmit,
    resetForm,
  };
}