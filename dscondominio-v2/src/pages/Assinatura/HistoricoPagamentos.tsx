import { useEffect } from "react"
import PageMeta from "../../components/common/PageMeta"
import PageBreadcrumb from "../../components/common/PageBreadCrumb"
import PagamentosView from "../../components/pagamentos/PagamentosView"
import usePagamentos from "../../hooks/usePagamentos"
import { useAuthStore } from "../../stores/authStore"
import toast from "react-hot-toast"

export default function HistoricoPagamentos() {
  const user = useAuthStore((s) => s.user)
  const condominioId = user?.condominio_id || user?.condominioId

  const {
    items,
    loading,
    error,
    page,
    totalPages,
    totalCount,
    filters,
    totalPagoPeriodo,
    proximoVencimento,
    setFilter,
    setPage,
    fetchPagamentos,
  } = usePagamentos()

  useEffect(() => {
    if (condominioId) {
      fetchPagamentos(condominioId, page)
    }
  }, [condominioId, page, fetchPagamentos])

  useEffect(() => {
    if (error) {
      toast.error(error)
    }
  }, [error])

  const handleChangeFilter = (key: string, value: string) => {
    setFilter(key, value)
  }

  const handleChangePage = (newPage: number) => {
    setPage(newPage)
  }

  const handleRetry = () => {
    if (condominioId) {
      fetchPagamentos(condominioId, page)
    }
  }

  return (
    <div>
      <PageMeta title="Histórico de Pagamentos | DSCondominio" description="Histórico de pagamentos da assinatura" />
      <PageBreadcrumb pageTitle="Histórico de Pagamentos" />

      <PagamentosView
        items={items}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        totalPagoPeriodo={totalPagoPeriodo}
        proximoVencimento={proximoVencimento}
        filters={filters}
        onChangeFilter={handleChangeFilter}
        onChangePage={handleChangePage}
        onRetry={handleRetry}
      />
    </div>
  )
}
