import type { Documento } from "../../hooks/useDocumentos"

interface DocumentoViewProps {
  documentos: Documento[]
  perfil: string | null
  totalCount: number
  totalPages: number
  page: number
  onPageChange: (page: number) => void
  onDownload: (id: number) => void
  onRename: (doc: Documento) => void
  onDelete: (doc: Documento) => void
}

export default function DocumentoView({
  documentos,
  perfil,
  totalCount,
  totalPages,
  page,
  onPageChange,
  onDownload,
  onRename,
  onDelete,
}: DocumentoViewProps) {
  const showCondominio = !!perfil && ["A", "S"].includes(perfil)
  const canManage = !!perfil && ["A", "S"].includes(perfil)

  return (
    <>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400 border-collapse">
          <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-800 dark:text-gray-400">
            <tr>
              <th className="px-6 py-4 rounded-tl-lg">Nome do Arquivo</th>
              <th className="px-6 py-4">Categoria</th>
              {showCondominio && <th className="px-6 py-4">Condominio</th>}
              <th className="px-6 py-4 rounded-tr-lg text-right">Acoes</th>
            </tr>
          </thead>
          <tbody>
            {documentos.map((doc) => (
              <tr key={doc.id} className="border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 transition hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                  <div className="flex items-center gap-3">
                    <svg className="h-5 w-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="truncate max-w-[300px]">{doc.titulo}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                    {doc.tipo?.nome || "Geral"}
                  </span>
                </td>
                {showCondominio && <td className="px-6 py-4">{doc.condominio}</td>}
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => onDownload(doc.id)} className="p-2 text-brand-500 hover:bg-brand-50 rounded-lg dark:hover:bg-brand-500/10" title="Baixar">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                    {canManage && (
                      <>
                        <button onClick={() => onRename(doc)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700" title="Renomear">
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button onClick={() => onDelete(doc)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg dark:hover:bg-red-500/10" title="Excluir">
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="block md:hidden space-y-3">
        {documentos.map((doc) => (
          <div key={doc.id} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <div className="flex items-start gap-3">
              <svg className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 truncate dark:text-white">{doc.titulo}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                    {doc.tipo?.nome || "Geral"}
                  </span>
                  {showCondominio && <span className="text-xs text-gray-400">{doc.condominio}</span>}
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
              <button onClick={() => onDownload(doc.id)} className="flex items-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600">
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Baixar
              </button>
              {canManage && (
                <>
                  <button onClick={() => onRename(doc)} className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800">
                    Renomear
                  </button>
                  <button onClick={() => onDelete(doc)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20">
                    Excluir
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 mt-4">
          <p className="text-sm text-gray-500 order-2 sm:order-1">
            {totalCount} documento{totalCount !== 1 ? "s" : ""}
          </p>
          <div className="flex items-center gap-1 order-1 sm:order-2">
            <button onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page === 1} className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800">
              Anterior
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => onPageChange(p)}
                className={`hidden sm:inline-flex w-8 h-8 items-center justify-center rounded-lg text-sm font-medium ${
                  p === page ? "bg-brand-500 text-white" : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                {p}
              </button>
            ))}
            <span className="sm:hidden text-xs text-gray-500 px-1">{page}/{totalPages}</span>
            <button onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800">
              Proximo
            </button>
          </div>
        </div>
      )}
    </>
  )
}
