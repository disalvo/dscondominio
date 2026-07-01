import { useEffect, useState } from 'react';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import api from '../../services/api';
import { authService } from '../../services/auth';

interface Usuario {
  id: number;
  nome: string;
  email: string;
  unidade: string;
  bloco: string;
  perfil: string;
}

export default function UsersList() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUsuarios() {
      try {
        const user = authService.getUser();
        if (!user || (!user.condominio_id && !user.condominioId)) {
            setError('Sessão inválida ou Condomínio não identificado.');
            setLoading(false);
            return;
        }

        const condId = user.condominio_id || user.condominioId;
        const response = await api.get(`/v1/usuarios?condominio_id=${condId}`);
        setUsuarios(response.data);
      } catch (err: any) {
        setError(err.response?.data?.msg || 'Erro ao carregar os moradores.');
      } finally {
        setLoading(false);
      }
    }

    fetchUsuarios();
  }, []);

  return (
    <div>
      <PageMeta
        title="Moradores | DSCondominio"
        description="Gestão de moradores e usuários do condomínio"
      />
      
      <PageBreadcrumb pageTitle="Moradores e Usuários" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6 lg:p-10">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            Lista de Moradores
          </h3>
          <button className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600">
            <svg className="fill-current" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M10 2.5C10.4142 2.5 10.75 2.83579 10.75 3.25V9.25H16.75C17.1642 9.25 17.5 9.58579 17.5 10C17.5 10.4142 17.1642 10.75 16.75 10.75H10.75V16.75C10.75 17.1642 10.4142 17.5 10 17.5C9.58579 17.5 9.25 17.1642 9.25 16.75V10.75H3.25C2.83579 10.75 2.5 10.4142 2.5 10C2.5 9.58579 2.83579 9.25 3.25 9.25H9.25V3.25C9.25 2.83579 9.58579 2.5 10 2.5Z" fill=""/>
            </svg>
            Novo Morador
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-10">
            <p className="text-gray-500">Carregando moradores...</p>
          </div>
        ) : error ? (
          <div className="rounded-lg bg-error-50 p-4 text-sm text-error-500 dark:bg-error-500/10 dark:text-error-400">
            {error}
          </div>
        ) : usuarios.length === 0 ? (
          <div className="flex items-center justify-center p-10">
            <p className="text-gray-500">Nenhum morador registrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
              <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-6 py-3">Nome</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Perfil</th>
                  <th className="px-6 py-3">Bloco / Unidade</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id} className="border-b bg-white dark:border-gray-800 dark:bg-gray-900">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      {usuario.nome}
                    </td>
                    <td className="px-6 py-4">{usuario.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${usuario.perfil === 'A' ? 'bg-success-100 text-success-800 dark:bg-success-500/20 dark:text-success-500' : 'bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-500'}`}>
                        {usuario.perfil === 'A' ? 'Síndico/Admin' : 'Morador'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {usuario.bloco ? `${usuario.bloco} - ` : ''} {usuario.unidade}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
