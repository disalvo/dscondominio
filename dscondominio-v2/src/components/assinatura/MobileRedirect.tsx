import { useEffect } from "react"

interface MobileRedirectProps {
  url?: string
  appName?: string
  message?: string
}

export default function MobileRedirect({
  url = "https://dscondominio.com.br/app",
  appName = "DSCondomínio",
  message = "Você está sendo redirecionado para o aplicativo...",
}: MobileRedirectProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.href = url
    }, 2000)
    return () => clearTimeout(timer)
  }, [url])

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-white/[0.03]">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-2">
          {appName}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {message}
        </p>
        <div className="mt-6 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        </div>
        <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
          Se não for redirecionado automaticamente,{" "}
          <a href={url} className="text-brand-500 hover:underline">
            clique aqui
          </a>
        </p>
      </div>
    </div>
  )
}
