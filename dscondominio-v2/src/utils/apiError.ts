type ApiError = {
  response?: { data?: { msg?: string; message?: string } }
  message?: string
}

// ponytail: shallow cast instead of axios.isAxiosError — every caller only
// needs the message string. Narrow properly if a caller ever needs status/code.
export function apiErrorMessage(err: unknown, fallback: string): string {
  const e = err as ApiError | null
  return e?.response?.data?.msg || e?.response?.data?.message || e?.message || fallback
}
