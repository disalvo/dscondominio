import { useState } from 'react';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import { apiErrorMessage } from '../../utils/apiError'

interface RelatorioOption {
  titulo: string;
  descricao: string;
  endpoint: string;
  icone: string;
}

export default function RelatoriosList() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const relatorios: RelatorioOption[] = [
    {
      titulo: 'Reservas',
      descricao: 'Relatório de reservas de áreas comuns',
      endpoint: '/v1/relatorios/reservas',
      icone: '📅'
    },
    {
      titulo: 'Reservas (Calendário)',
      descricao: 'Visualização em calendário das reservas',
      endpoint: '/v1/relatorios/reservasCalendario',
      icone: '📆'
    },
    {
      titulo: 'Download Calendário Reservas',
      descricao: 'Baixar calendário de reservas em PDF',
      endpoint: '/v1/relatorios/downloadReservasCalendario',
      icone: '⬇️'
    },
    {
      titulo: 'Despesas',
      descricao: 'Relatório financeiro de despesas',
      endpoint: '/v1/relatorios/despesas',
      icone: '💰'
    }
  ];

  const handleDownload = async (endpoint: string, titulo: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('api_token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080/api'}${endpoint}`, {
        headers: {
          'Authorization-Key': token || '',
        }
      });
      
      if (!response.ok) throw new Error('Failed to download report');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${titulo.toLowerCase().replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to download report'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Relatórios | DSCondominio"
        description="Relatórios e exports do condomínio."
      />
      <PageBreadcrumb pageTitle="Relatórios" />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {relatorios.map((relatorio) => (
          <div key={relatorio.endpoint} className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <span className="text-3xl">{relatorio.icone}</span>
                <div>
                  <h3 className="text-lg font-medium text-gray-800 dark:text-white/90">
                    {relatorio.titulo}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {relatorio.descricao}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDownload(relatorio.endpoint, relatorio.titulo)}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
              >
                {loading ? 'Gerando...' : 'Baixar PDF'}
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-500">
          {error}
        </div>
      )}
    </>
  );
}
