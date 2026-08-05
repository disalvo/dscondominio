import { useState } from "react"
import PageMeta from "../../components/common/PageMeta"
import PageBreadcrumb from "../../components/common/PageBreadCrumb"
import api from "../../services/api"
import { useAuthStore } from "../../stores/authStore"
import { useDocumentos, type Documento } from "../../hooks/useDocumentos"
import DocumentoView from "../../components/documentos/DocumentoView"
import toast from "react-hot-toast"
import { apiErrorMessage } from "../../utils/apiError"

interface ArquivoResponse {
  id: number
  arquivo: string
  hash: string
  tamanho: number
  extensao: string
}

export default function DocumentosList() {
  const user = useAuthStore((s) => s.user)
  const perfil = user?.perfil ?? null
  const condominioId = user?.condominio_id || user?.condominioId
  const canAdd = !!perfil && ["A", "S"].includes(perfil)

  const {
    tipos,
    loading,
    error,
    selectedTipoSlug,
    searchTerm,
    page,
    totalPages,
    filteredCount,
    paginated,
    setSelectedTipoSlug,
    setPage,
    handleSearchChange,
    refetch,
  } = useDocumentos(condominioId)

  const [showModal, setShowModal] = useState(false)
  const [showRenameModal, setShowRenameModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [selectedDoc, setSelectedDoc] = useState<Documento | null>(null)

  const [addFile, setAddFile] = useState<File | null>(null)
  const [addTitulo, setAddTitulo] = useState("")
  const [addTipoId, setAddTipoId] = useState<number | "">("")
  const [addUploading, setAddUploading] = useState(false)
  const [addArquivoId, setAddArquivoId] = useState<number | null>(null)

  const [renameTitulo, setRenameTitulo] = useState("")

  const handleDownload = async (id: number) => {
    try {
      const response = await api.get(`/v1/documentos/download/${id}`, {
        responseType: "blob",
      })
      const contentDisposition = response.headers["content-disposition"]
      let filename = `documento-${id}`
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?(.+?)"?$/)
        if (match) filename = match[1]
      }
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const a = document.createElement("a")
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      toast.error("Erro ao baixar arquivo.")
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !condominioId) return

    setAddFile(file)
    setAddTitulo(file.name.replace(/\.[^.]+$/, ""))
    setAddUploading(true)

    try {
      const formData = new FormData()
      formData.append("files", file)
      formData.append("condominio", String(condominioId))

      const res = await api.post<{ error: boolean; arquivo: ArquivoResponse }>("/v1/arquivos", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      setAddArquivoId(res.data.arquivo.id)
      toast.success("Arquivo enviado com sucesso.")
    } catch {
      toast.error("Falha ao enviar arquivo.")
      setAddFile(null)
      setAddArquivoId(null)
    } finally {
      setAddUploading(false)
    }
  }

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addArquivoId || !addTipoId || !condominioId) return

    try {
      await api.post("/v1/documentos", {
        titulo: addTitulo,
        tipo_id: addTipoId,
        arquivo_id: addArquivoId,
        condominio_id: condominioId,
      })
      toast.success("Documento cadastrado com sucesso.")
      setShowModal(false)
      resetAddForm()
      refetch()
    } catch (err) {
      toast.error(apiErrorMessage(err, "Falha ao cadastrar documento."))
    }
  }

  const resetAddForm = () => {
    setAddFile(null)
    setAddTitulo("")
    setAddTipoId("")
    setAddArquivoId(null)
    setAddUploading(false)
  }

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDoc || !renameTitulo || renameTitulo.length < 3) return

    try {
      await api.put(`/v1/documentos/${selectedDoc.id}`, { titulo: renameTitulo })
      toast.success("Documento renomeado.")
      setShowRenameModal(false)
      setSelectedDoc(null)
      refetch()
    } catch (err) {
      toast.error(apiErrorMessage(err, "Falha ao renomear."))
    }
  }

  const handleDelete = async () => {
    if (!selectedDoc) return

    try {
      await api.delete(`/v1/documentos/${selectedDoc.id}`)
      toast.success("Documento removido.")
      setShowDeleteConfirm(false)
      setSelectedDoc(null)
      refetch()
    } catch (err) {
      toast.error(apiErrorMessage(err, "Falha ao remover documento."))
    }
  }

  const openRename = (doc: Documento) => {
    setSelectedDoc(doc)
    setRenameTitulo(doc.titulo)
    setShowRenameModal(true)
  }

  const openDelete = (doc: Documento) => {
    setSelectedDoc(doc)
    setShowDeleteConfirm(true)
  }

  return (
    <div>
      <PageMeta title="Documentos | DSCondominio" description="Repositório de atas, comunicados, balancetes e outros documentos." />
      <PageBreadcrumb pageTitle="Documentos" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6 lg:p-10">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            Repositório Eletrônico
          </h3>
          {canAdd && (
            <button
              onClick={() => setShowModal(true)}
              className="flex w-max items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600"
            >
              <svg className="fill-current" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path fillRule="evenodd" clipRule="evenodd" d="M10 2.5C10.4142 2.5 10.75 2.83579 10.75 3.25V9.25H16.75C17.1642 9.25 17.5 9.58579 17.5 10C17.5 10.4142 17.1642 10.75 16.75 10.75H10.75V16.75C10.75 17.1642 10.4142 17.5 10 17.5C9.58579 17.5 9.25 17.1642 9.25 16.75V10.75H3.25C2.83579 10.75 2.5 10.4142 2.5 10C2.5 9.58579 2.83579 9.25 3.25 9.25H9.25V3.25C9.25 2.83579 9.58579 2.5 10 2.5Z" />
              </svg>
              Importar Arquivo
            </button>
          )}
        </div>

        {!loading && !error && (
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <select
              value={selectedTipoSlug}
              onChange={(e) => setSelectedTipoSlug(e.target.value)}
              className="w-full sm:w-64 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">Todos os tipos</option>
              {tipos.map((t) => (
                <option key={t.id} value={t.slug}>
                  {t.nome}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Buscar por título..."
              className="w-full sm:w-80 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
            />
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center p-10">
            <p className="text-gray-500">Carregando documentos...</p>
          </div>
        ) : error ? (
          <div className="rounded-lg bg-error-50 p-4 text-sm text-error-500 dark:bg-error-500/10 dark:text-error-400">
            {error}
          </div>
        ) : filteredCount === 0 ? (
          <div className="flex items-center justify-center p-10">
            <p className="text-gray-500">Nenhum documento encontrado.</p>
          </div>
        ) : (
          <DocumentoView
            documentos={paginated}
            perfil={perfil}
            totalCount={filteredCount}
            totalPages={totalPages}
            page={page}
            onPageChange={setPage}
            onDownload={handleDownload}
            onRename={openRename}
            onDelete={openDelete}
          />
        )}
      </div>

      {/* Add Document Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => { setShowModal(false); resetAddForm() }} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
              Importar Documento
            </h4>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Arquivo <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex w-full cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-4 py-6 text-sm text-gray-500 hover:border-brand-500 dark:border-gray-600 dark:text-gray-400">
                    {addFile ? (
                      <span className="text-gray-700 dark:text-gray-300">{addFile.name}</span>
                    ) : (
                      <span>Clique para selecionar o arquivo</span>
                    )}
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.xlsx,.xls,.doc,.docx,.txt,.png,.jpeg,.jpg,.gif"
                      onChange={handleFileSelect}
                      disabled={addUploading}
                    />
                  </label>
                  {addUploading && (
                    <span className="text-sm text-brand-500 shrink-0">Enviando...</span>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Título <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={addTitulo}
                  onChange={(e) => setAddTitulo(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  required
                  maxLength={100}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Tipo <span className="text-red-500">*</span>
                </label>
                <select
                  value={addTipoId}
                  onChange={(e) => setAddTipoId(Number(e.target.value))}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  required
                >
                  <option value="" disabled>-- Selecione o Tipo --</option>
                  {tipos.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={!addArquivoId || !addTipoId}
                  className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 dark:bg-brand-500 dark:hover:bg-brand-600"
                >
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetAddForm() }}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {showRenameModal && selectedDoc && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowRenameModal(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
              Renomear Documento
            </h4>
            <form onSubmit={handleRenameSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Novo título
                </label>
                <input
                  type="text"
                  value={renameTitulo}
                  onChange={(e) => setRenameTitulo(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  required
                  minLength={3}
                  maxLength={100}
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={!renameTitulo || renameTitulo.length < 3}
                  className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 dark:bg-brand-500 dark:hover:bg-brand-600"
                >
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => setShowRenameModal(false)}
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
      {showDeleteConfirm && selectedDoc && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowDeleteConfirm(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
              Confirmar Exclusão
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
              Tem certeza que deseja remover o documento <strong>{selectedDoc.titulo}</strong>? Esta ação não pode ser desfeita.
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
    </div>
  )
}
