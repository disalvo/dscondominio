import { useState } from "react"
import PageMeta from "../../components/common/PageMeta"
import PageBreadcrumb from "../../components/common/PageBreadCrumb"
import { useAuthStore } from "../../stores/authStore"
import { useUsuarios, type Usuario } from "../../hooks/useUsuarios"
import UsuarioView from "../../components/usuarios/UsuarioView"
import toast from "react-hot-toast"
import { apiErrorMessage } from "../../utils/apiError"

export default function UsersList() {
  const user = useAuthStore((s) => s.user)
  const perfil = user?.perfil ?? null
  const condominioId = user?.condominio_id || user?.condominioId

  const {
    loading,
    error,
    searchTerm,
    page,
    totalPages,
    filteredCount,
    paginated,
    setPage,
    handleSearchChange,
    updateUsuario,
    deleteUsuario,
    tornarSindico,
  } = useUsuarios(condominioId)

  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showTornarSindicoConfirm, setShowTornarSindicoConfirm] = useState(false)
  const [selectedUsuario, setSelectedUsuario] = useState<Usuario | null>(null)
  const [editNome, setEditNome] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [editBloco, setEditBloco] = useState("")
  const [editUnidade, setEditUnidade] = useState("")

  const openEdit = (usuario: Usuario) => {
    setSelectedUsuario(usuario)
    setEditNome(usuario.nome)
    setEditEmail(usuario.email)
    setEditBloco(usuario.bloco || "")
    setEditUnidade(usuario.unidade || "")
    setShowEditModal(true)
  }

  const openDelete = (usuario: Usuario) => {
    setSelectedUsuario(usuario)
    setShowDeleteConfirm(true)
  }

  const openTornarSindico = (usuario: Usuario) => {
    setSelectedUsuario(usuario)
    setShowTornarSindicoConfirm(true)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUsuario) return

    try {
      await updateUsuario(selectedUsuario.id, {
        nome: editNome,
        email: editEmail,
        bloco: editBloco,
        unidade: editUnidade,
        condominioId: condominioId,
      })
      toast.success("Morador atualizado com sucesso.")
      setShowEditModal(false)
      setSelectedUsuario(null)
    } catch (err) {
      toast.error(apiErrorMessage(err, "Falha ao atualizar morador."))
    }
  }

  const handleDelete = async () => {
    if (!selectedUsuario) return

    try {
      await deleteUsuario(selectedUsuario.id)
      toast.success("Morador removido.")
      setShowDeleteConfirm(false)
      setSelectedUsuario(null)
    } catch (err) {
      toast.error(apiErrorMessage(err, "Falha ao remover morador."))
    }
  }

  const handleTornarSindico = async () => {
    if (!selectedUsuario) return

    try {
      await tornarSindico(selectedUsuario.id)
      toast.success(`${selectedUsuario.nome} agora é síndico.`)
      setShowTornarSindicoConfirm(false)
      setSelectedUsuario(null)
    } catch (err) {
      toast.error(apiErrorMessage(err, "Falha ao alterar perfil."))
    }
  }

  return (
    <div>
      <PageMeta title="Moradores | DSCondominio" description="Gestão de moradores e usuários do condomínio" />
      <PageBreadcrumb pageTitle="Moradores e Usuários" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6 lg:p-10">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            Lista de Moradores
          </h3>
          <button className="flex w-max items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600">
            <svg className="fill-current" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path fillRule="evenodd" clipRule="evenodd" d="M10 2.5C10.4142 2.5 10.75 2.83579 10.75 3.25V9.25H16.75C17.1642 9.25 17.5 9.58579 17.5 10C17.5 10.4142 17.1642 10.75 16.75 10.75H10.75V16.75C10.75 17.1642 10.4142 17.5 10 17.5C9.58579 17.5 9.25 17.1642 9.25 16.75V10.75H3.25C2.83579 10.75 2.5 10.4142 2.5 10C2.5 9.58579 2.83579 9.25 3.25 9.25H9.25V3.25C9.25 2.83579 9.58579 2.5 10 2.5Z" />
            </svg>
            Novo Morador
          </button>
        </div>

        {!loading && !error && (
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Buscar por nome ou email..."
              className="w-full sm:w-80 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
            />
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center p-10">
            <p className="text-gray-500">Carregando moradores...</p>
          </div>
        ) : error ? (
          <div className="rounded-lg bg-error-50 p-4 text-sm text-error-500 dark:bg-error-500/10 dark:text-error-400">
            {error}
          </div>
        ) : filteredCount === 0 ? (
          <div className="flex items-center justify-center p-10">
            <p className="text-gray-500">Nenhum morador encontrado.</p>
          </div>
        ) : (
          <UsuarioView
            usuarios={paginated}
            perfil={perfil}
            totalCount={filteredCount}
            totalPages={totalPages}
            page={page}
            onPageChange={setPage}
            onEdit={openEdit}
            onDelete={openDelete}
            onTornarSindico={openTornarSindico}
          />
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && selectedUsuario && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowEditModal(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
              Editar Morador
            </h4>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Nome <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editNome}
                  onChange={(e) => setEditNome(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    Bloco
                  </label>
                  <input
                    type="text"
                    value={editBloco}
                    onChange={(e) => setEditBloco(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    Unidade <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editUnidade}
                    onChange={(e) => setEditUnidade(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    required
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600"
                >
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && selectedUsuario && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowDeleteConfirm(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
              Confirmar Exclusão
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
              Tem certeza que deseja remover o morador <strong>{selectedUsuario.nome}</strong>? Esta ação não pode ser desfeita.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDelete}
                className="rounded-lg bg-red-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-600"
              >
                Excluir
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tornar Síndico Confirmation */}
      {showTornarSindicoConfirm && selectedUsuario && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowTornarSindicoConfirm(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
              Tornar Síndico
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
              Tem certeza que deseja tornar <strong>{selectedUsuario.nome}</strong> síndico do condomínio?
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleTornarSindico}
                className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-600"
              >
                Confirmar
              </button>
              <button
                onClick={() => setShowTornarSindicoConfirm(false)}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}