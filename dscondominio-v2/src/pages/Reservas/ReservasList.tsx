import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import DatePicker from '../../components/form/date-picker';
import api from '../../services/api';
import { apiErrorMessage } from '../../utils/apiError'

interface Reserva {
  id: number;
  data: string;
  dataSolicitacao: string;
  horario: string | null;
  recurso: string;
  status: string;
  statusStr: string;
  podeCancelar: boolean;
}

function formatDate(dateStr: string, locale: string): string {
  const [d, m, y] = dateStr.split('/');
  return new Date(+y, +m - 1, +d).toLocaleDateString(locale);
}

interface Recurso {
  id: number;
  nome: string;
  agendamento: string;
  tempo_reserva: number;
}

type FormValues = {
  recurso_id: string;
  data: string;
  horario: string;
};

export default function ReservasList() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    unregister,
    formState: { errors },
  } = useForm<FormValues>();

  const selectedRecursoId = watch('recurso_id');
  const selectedRecurso = recursos.find(r => r.id.toString() === selectedRecursoId);

  useEffect(() => {
    if (selectedRecurso?.agendamento !== 'horario') {
      unregister('horario');
    }
  }, [selectedRecurso, unregister]);

  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    fetchReservas();
  }, []);

  const fetchReservas = async () => {
    try {
      const response = await api.get('/v1/reservas');
      const data = response.data.data || response.data;
      if (Array.isArray(data)) {
        setReservas(data);
      } else {
        throw new Error(data?.msg || 'Invalid response format');
      }
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to fetch reservas'));
    } finally {
      setLoading(false);
    }
  };

  const fetchRecursos = async () => {
    try {
      const response = await api.get('/v1/recursos');
      const data = response.data.data || response.data;
      setRecursos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch recursos', err);
    }
  };

  const onSubmit = async (data: FormValues) => {
    setSaving(true);
    setFormError(null);

    try {
      await api.post('/v1/reservas', data);
      toast.success('Reserva criada com sucesso!');
      setShowModal(false);
      reset({ recurso_id: '', data: '', horario: '' });
      fetchReservas();
    } catch (err) {
      const msg = apiErrorMessage(err, 'Failed to create reservation');
      toast.error(msg);
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'C':
        return 'bg-green-100 text-green-800';
      case 'P':
        return 'bg-yellow-100 text-yellow-800';
      case 'R':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const locale = navigator.language;

  return (
    <>
      <PageMeta
        title="Minhas Reservas | DSCondominio"
        description="Reservas de áreas comuns."
      />
      <PageBreadcrumb pageTitle="Minhas Reservas" />
      
      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="px-6 py-5 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-800 dark:text-white/90">
            Reservas de Áreas Comuns
          </h3>
          <button
            onClick={() => { setShowModal(true); if (recursos.length === 0) fetchRecursos(); }}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
          >
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nova Reserva
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y border-t border-gray-200 dark:border-gray-800 dark:divide-gray-800">
            <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">Recurso</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">Data</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">Horário</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-800 dark:bg-transparent">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                    Carregando reservas...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-sm text-red-500">
                    {error}
                  </td>
                </tr>
              ) : reservas.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                    Nenhuma reserva encontrada.
                  </td>
                </tr>
              ) : (
                reservas.map((reserva) => (
                  <tr key={reserva.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-white/90">
                      {reserva.recurso}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(reserva.data, locale)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {reserva.horario || 'Dia inteiro'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(reserva.status)}`}>
                        {reserva.statusStr}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for New Reservation */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
            
            <div className="relative w-full max-w-md rounded-2xl bg-white p-6 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
                Nova Reserva
              </h3>
              
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-4">
                  <label
                    htmlFor="recurso_id"
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Área Comum *
                  </label>
                  <select
                    id="recurso_id"
                    {...register('recurso_id', { required: 'Selecione uma área comum' })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Selecione...</option>
                    {recursos.map((r) => (
                      <option key={r.id} value={r.id}>{r.nome}</option>
                    ))}
                  </select>
                  {errors.recurso_id && (
                    <p className="mt-1 text-xs text-red-500">{errors.recurso_id.message}</p>
                  )}
                </div>

                <div className="mb-4">
                  <Controller
                    name="data"
                    control={control}
                    rules={{ required: 'Selecione uma data' }}
                    render={({ field: { onChange, value } }) => (
                      <DatePicker
                        id="data-reserva"
                        label="Data *"
                        placeholder="Selecione uma data"
                        defaultDate={value || undefined}
                        onChange={(_, dateStr) => onChange(dateStr)}
                      />
                    )}
                  />
                  {errors.data && (
                    <p className="mt-1 text-xs text-red-500">{errors.data.message}</p>
                  )}
                </div>

                {selectedRecurso?.agendamento === 'horario' && (
                  <div className="mb-4">
                    <label
                      htmlFor="horario"
                      className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Horário *
                    </label>
                    <input
                      id="horario"
                      type="time"
                      {...register('horario', { required: selectedRecurso?.agendamento === 'horario' ? 'Selecione um horário' : false })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                    {errors.horario && (
                      <p className="mt-1 text-xs text-red-500">{errors.horario.message}</p>
                    )}
                  </div>
                )}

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
                    {saving ? 'Salvando...' : 'Reservar'}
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
