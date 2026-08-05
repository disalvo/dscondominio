import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import PageMeta from "../components/common/PageMeta"
import PageBreadcrumb from "../components/common/PageBreadCrumb"
import api from "../services/api"
import { useAuthStore } from "../stores/authStore"
import { useTheme } from "../context/ThemeContext"
import { apiErrorMessage } from "../utils/apiError"

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null

  let score = 0
  if (password.length >= 6) score++
  if (password.length >= 10) score++
  if (/[A-Z]/.test(password)) score++
  if (/[a-z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  const levels = [
    { label: "Fraca", color: "bg-red-500", width: "w-1/6" },
    { label: "Fraca", color: "bg-red-500", width: "w-2/6" },
    { label: "Boa", color: "bg-yellow-500", width: "w-3/6" },
    { label: "Forte", color: "bg-green-500", width: "w-4/6" },
    { label: "Forte", color: "bg-green-500", width: "w-5/6" },
    { label: "Muito Forte", color: "bg-green-600", width: "w-full" },
  ]

  const level = levels[Math.min(score, 5)]

  return (
    <div className="mt-2">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <div className={`h-full ${level.color} ${level.width} rounded-full transition-all`} />
      </div>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        {level.label}
      </p>
    </div>
  )
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-400">
      <div className="relative" onClick={(e) => { e.preventDefault(); onChange(!checked) }}>
        <div
          className={`block h-6 w-11 rounded-full transition-colors ${
            checked ? "bg-brand-500" : "bg-gray-200 dark:bg-white/10"
          }`}
        />
        <div
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-full" : "translate-x-0"
          }`}
        />
      </div>
      <span onClick={(e) => { e.preventDefault(); onChange(!checked) }}>{label}</span>
    </label>
  )
}

export default function UserProfiles() {
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)

  const [nome, setNome] = useState(user?.nome || "")
  const [bloco, setBloco] = useState(user?.bloco || "")
  const [unidade, setUnidade] = useState(user?.unidade || "")
  const [savingNome, setSavingNome] = useState(false)

  const [senhaAtual, setSenhaAtual] = useState("")
  const [novaSenha, setNovaSenha] = useState("")
  const [confirmSenha, setConfirmSenha] = useState("")
  const [savingSenha, setSavingSenha] = useState(false)

  const [notifReservas, setNotifReservas] = useState(false)
  const [notifDocumentos, setNotifDocumentos] = useState(false)
  const [notifBoletos, setNotifBoletos] = useState(false)
  const [savingNotif, setSavingNotif] = useState(false)
  const { theme: currentTheme, setTheme: setCurrentTheme } = useTheme()

  useEffect(() => {
  if (!user?.id) return
  api.get(`/v1/usuario/${user.id}`).then((res) => {
  const data = res.data.data || res.data
  setNotifReservas(data.email_reservas === "1" || data.email_reservas === true)
  setNotifDocumentos(data.email_documentos === "1" || data.email_documentos === true)
  setNotifBoletos(data.email_boletos === "1" || data.email_boletos === true)
  setBloco(data.bloco || "")
  setUnidade(data.unidade || "")
  }).catch(() => {})
  }, [user])

  async function handleSaveNome() {
   if (!user?.id || !nome.trim()) return
   setSavingNome(true)
   try {
   await api.put(`/v1/usuarios/${user.id}`, { nome, bloco, unidade })
   setUser({ ...user, nome, bloco, unidade })
   toast.success("Perfil atualizado com sucesso!")
   } catch (err) {
   toast.error(apiErrorMessage(err, "Erro ao atualizar perfil"))
   } finally {
   setSavingNome(false)
   }
   }

  async function handleSaveSenha() {
    if (novaSenha !== confirmSenha) {
      toast.error("As senhas não conferem")
      return
    }
    if (novaSenha.length < 6) {
      toast.error("A nova senha deve ter pelo menos 6 caracteres")
      return
    }
    setSavingSenha(true)
    try {
      await api.post("/v1/auth/trocarSenha", {
        senhaAtual,
        novaSenha,
      })
      toast.success("Senha alterada com sucesso!")
      setSenhaAtual("")
      setNovaSenha("")
      setConfirmSenha("")
    } catch (err) {
      toast.error(apiErrorMessage(err, "Erro ao alterar senha"))
    } finally {
      setSavingSenha(false)
    }
  }

  async function handleSaveNotif() {
    if (!user?.id) return
    setSavingNotif(true)
    try {
      await api.put(`/v1/usuarios/updateNotificacoes/${user.id}`, {
        email_reservas: notifReservas ? "1" : "0",
        email_documentos: notifDocumentos ? "1" : "0",
        email_boletos: notifBoletos ? "1" : "0",
      })
      toast.success("Preferências salvas!")
    } catch (err) {
      toast.error(apiErrorMessage(err, "Erro ao salvar preferências"))
    } finally {
      setSavingNotif(false)
    }
  }

  return (
    <>
      <PageMeta title="Perfil | DSCondominio" description="Configurações do perfil" />
      <PageBreadcrumb pageTitle="Perfil" />

      <div className="space-y-6">
        {/* Nome */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
            Nome
          </h3>
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Seu nome
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <button
              onClick={handleSaveNome}
              disabled={savingNome || !nome.trim()}
              className="rounded-lg bg-blue-500 px-6 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {savingNome ? "Salvando..." : "Salvar"}
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Bloco
              </label>
              <input
                type="text"
                value={bloco}
                onChange={(e) => setBloco(e.target.value)}
                placeholder="Ex: A, B, Torre 1"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Se não houver bloco, deixar vazio
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Unidade
              </label>
              <input
                type="text"
                value={unidade}
                onChange={(e) => setUnidade(e.target.value)}
                placeholder="Ex: 101, 202, 303"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Senha */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
            Senha
          </h3>
          <div className="space-y-4 max-w-md">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Senha atual
              </label>
              <input
                type="password"
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Nova senha
              </label>
              <input
                type="password"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
              <PasswordStrength password={novaSenha} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Confirmar nova senha
              </label>
              <input
                type="password"
                value={confirmSenha}
                onChange={(e) => setConfirmSenha(e.target.value)}
                className={`w-full rounded-lg border px-4 py-2 text-sm text-gray-800 focus:outline-none dark:text-white ${
                  confirmSenha && novaSenha !== confirmSenha
                    ? "border-red-500 bg-red-50 dark:border-red-500 dark:bg-red-500/10"
                    : "border-gray-300 bg-white focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700"
                }`}
              />
              {confirmSenha && novaSenha !== confirmSenha && (
                <p className="mt-1 text-xs text-red-500">As senhas não conferem</p>
              )}
            </div>
            <button
              onClick={handleSaveSenha}
              disabled={savingSenha || !senhaAtual || !novaSenha || !confirmSenha}
              className="rounded-lg bg-blue-500 px-6 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {savingSenha ? "Salvando..." : "Alterar senha"}
            </button>
          </div>
        </div>

        {/* Notificações */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
            Notificações
          </h3>
          <div className="space-y-4">
            <Toggle label="Reservas" checked={notifReservas} onChange={setNotifReservas} />
            <Toggle label="Documentos" checked={notifDocumentos} onChange={setNotifDocumentos} />
            <Toggle label="Boletos" checked={notifBoletos} onChange={setNotifBoletos} />
            <button
              onClick={handleSaveNotif}
              disabled={savingNotif}
              className="rounded-lg bg-blue-500 px-6 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {savingNotif ? "Salvando..." : "Salvar preferências"}
            </button>
          </div>
        </div>

        {/* Tema */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
            Aparência
          </h3>
          <div className="flex gap-4">
            {([["light", "Claro", "☀️"], ["dark", "Escuro", "🌙"]] as const).map(([value, label, icon]) => (
              <button
                key={value}
                onClick={() => setCurrentTheme(value)}
                className={`flex items-center gap-3 rounded-lg border-2 px-6 py-4 text-sm font-medium transition-all ${
                  currentTheme === value
                    ? "border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-500/10 dark:text-blue-400"
                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <span className="text-xl">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
