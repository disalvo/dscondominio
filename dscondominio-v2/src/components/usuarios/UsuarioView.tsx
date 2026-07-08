import type { Usuario } from "../../hooks/useUsuarios"

interface UsuarioViewProps {
  usuarios: Usuario[]
  perfil: string | null
  totalCount: number
  totalPages: number
  page: number
  onPageChange: (page: number) => void
  onEdit: (usuario: Usuario) => void
  onDelete: (usuario: Usuario) => void
  onTornarSindico: (usuario: Usuario) => void
}

export default function UsuarioView({
  usuarios,
  perfil,
  totalCount,
  totalPages,
  page,
  onPageChange,
  onEdit,
  onDelete,
  onTornarSindico,
}: UsuarioViewProps) {
  const canManage = !!perfil && ["A", "S"].includes(perfil)

  const perfilBadge = (p: string) => {
    if (p === "S") {
      return (
        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
          Síndico
        </span>
      )
    }
    return (
      <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
        Morador
      </span>
    )
  }

  return (
    <>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400 border-collapse">
          <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-800 dark:text-gray-400">
            <tr>
              <th className="px-6 py-4 rounded-tl-lg">Nome</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Perfil</th>
              <th className="px-6 py-4">Bloco / Unidade</th>
              <th className="px-6 py-4 rounded-tr-lg text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id} className="border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 transition hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                  {usuario.nome}
                </td>
                <td className="px-6 py-4">{usuario.email}</td>
                <td className="px-6 py-4">{perfilBadge(usuario.perfil)}</td>
                <td className="px-6 py-4">
                  {usuario.bloco ? `${usuario.bloco} - ` : ""}{usuario.unidade}
                </td>
                <td className="px-6 py-4 text-right">
                  {canManage && (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(usuario)}
                        className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700"
                        title="Editar"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDelete(usuario)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg dark:hover:bg-red-500/10"
                        title="Excluir"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                      {usuario.perfil === "M" && (
                        <button
                          onClick={() => onTornarSindico(usuario)}
                          className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg dark:hover:bg-amber-500/10"
                          title="Tornar Síndico"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                          </svg>
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="block md:hidden space-y-3">
        {usuarios.map((usuario) => (
          <div key={usuario.id} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 truncate dark:text-white">
                  {usuario.nome}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{usuario.email}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {perfilBadge(usuario.perfil)}
                  <span className="text-xs text-gray-400">
                    {usuario.bloco ? `${usuario.bloco} - ` : ""}{usuario.unidade}
                  </span>
                </div>
              </div>
            </div>
            {canManage && (
              <div className="mt-3 flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={() => onEdit(usuario)}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Editar
                </button>
                <button
                  onClick={() => onDelete(usuario)}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                >
                  Excluir
                </button>
                {usuario.perfil === "M" && (
                  <button
                    onClick={() => onTornarSindico(usuario)}
                    className="rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-medium text-amber-600 hover:bg-amber-50 dark:border-amber-800 dark:hover:bg-amber-900/20"
                  >
                    Síndico
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 mt-4">
          <p className="text-sm text-gray-500 order-2 sm:order-1">
            {totalCount} morador{totalCount !== 1 ? "es" : ""}
          </p>
          <div className="flex items-center gap-1 order-1 sm:order-2">
            <button
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page === 1}
              className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Anterior
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className={`hidden sm:inline-flex w-8 h-8 items-center justify-center rounded-lg text-sm font-medium ${
                  p === page
                    ? "bg-brand-500 text-white"
                    : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                {p}
              </button>
            ))}
            <span className="sm:hidden text-xs text-gray-500 px-1">{page}/{totalPages}</span>
            <button
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Proximo
            </button>
          </div>
        </div>
      )}
    </>
  )
}