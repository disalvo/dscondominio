import { useEffect, useState } from 'react';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import api from '../../services/api';
import { apiErrorMessage } from '../../utils/apiError'

interface Classificado {
  id: number;
  titulo: string;
  descricao: string;
  valor: string;
  categoria_nome?: string;
  nome_usuario?: string;
  ativo: boolean;
  data_criacao: string;
}

export default function ClassificadosList() {
  const [classificados, setClassificados] = useState<Classificado[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    valor: '',
    telefone: '',
    email: '',
    whatsapp: false,
  });

  useEffect(() => {
    fetchClassificados();
  }, []);

  const fetchClassificados = async () => {
    try {
      const response = await api.get('/v1/classificados');
      setClassificados(response.data.data || response.data);
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to fetch classificados'));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      await api.post('/v1/classificados', formData);
      setShowModal(false);
      setFormData({
        titulo: '',
        descricao: '',
        valor: '',
        telefone: '',
        email: '',
        whatsapp: false,
      });
      fetchClassificados();
    } catch (err) {
      setFormError(apiErrorMessage(err, 'Failed to create classificado'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Classificados | DSCondominio"
        description="Classificados do condomínio."
      />
      <PageBreadcrumb pageTitle="Classificados" />
      
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-white/90">
            Classificados do Condomínio
          </h3>
          <p className="text-sm text-gray-500 mt-1">Compre, venda ou troque itens com seus vizinhos</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo Anúncio
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-8 text-sm text-gray-500">
            Carregando classificados...
          </div>
        ) : error ? (
          <div className="col-span-full text-center py-8 text-sm text-red-500">
            {error}
          </div>
        ) : classificados.length === 0 ? (
          <div className="col-span-full text-center py-8 text-sm text-gray-500">
            Nenhum classificado encontrado.
          </div>
        ) : (
          classificados.map((item) => (
            <div key={item.id} className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="flex justify-between items-start mb-3">
                <h4 className="text-lg font-medium text-gray-800 dark:text-white/90">
                  {item.titulo}
                </h4>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  item.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {item.ativo ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-3">
                {item.descricao}
              </p>
              
              <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-800">
                <div>
                  <p className="text-lg font-bold text-blue-600">
                    R$ {item.valor}
                  </p>
                  {item.categoria_nome && (
                    <p className="text-xs text-gray-500 mt-1">{item.categoria_nome}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-700 dark:text-gray-300">{item.nome_usuario}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(item.data_criacao).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal for New Classificado */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
            
            <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
                Novo Anúncio
              </h3>
              
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Título *
                  </label>
                  <input
                    type="text"
                    name="titulo"
                    value={formData.titulo}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    placeholder="Ex: Vendo sofa usado..."
                  />
                </div>

                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Descrição *
                  </label>
                  <textarea
                    name="descricao"
                    value={formData.descricao}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    placeholder="Descreva o item..."
                  />
                </div>

                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Valor (R$) *
                  </label>
                  <input
                    type="text"
                    name="valor"
                    value={formData.valor}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    placeholder="Ex: 500.00"
                  />
                </div>

                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    placeholder="(00) 00000-0000"
                  />
                </div>

                <div className="mb-4 flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="whatsapp"
                    checked={formData.whatsapp}
                    onChange={handleInputChange}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Este número tem WhatsApp
                  </span>
                </div>

                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    placeholder="seu@email.com"
                  />
                </div>

                {formError && (
                  <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-500">
                    {formError}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
                  >
                    {saving ? 'Salvando...' : 'Publicar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
