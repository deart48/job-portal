import React, { useState, useEffect } from 'react'
import { responseService } from '../services/responseService'
import { DataTable } from '../components/common/DataTable'
import { Modal } from '../components/common/Modal'
import { SearchFilter } from '../components/common/SearchFilter'
import { ResponseDetails } from '../components/forms/ResponseDetails'
import { Pagination } from '../components/common/Pagination'
import { useNotification } from '../context/NotificationContext'
import { useAuth } from '../context/AuthContext'
import { useFilter } from '../hooks/useFilter'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Ожидает' },
  { value: 'reviewed', label: 'Просмотрено' },
  { value: 'accepted', label: 'Принято' },
  { value: 'rejected', label: 'Отклонено' }
]

const CompanyResponsesPage = () => {
  const { user } = useAuth();
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  
  const [viewResponse, setViewResponse] = useState(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  
  const { showNotification } = useNotification()
  const { filters, updateFilter, clearAllFilters } = useFilter({
    search: '',
    status: '',
    dateFrom: '',
    dateTo: ''
  })

  const handleView = (response) => {
    setViewResponse(response)
    setIsViewModalOpen(true)
  }

  const handleStatusChange = async (id, newStatus) => {
    try {
      await responseService.updateStatus(id, newStatus)
      showNotification('Статус обновлён', 'success')
      fetchResponses()
    } catch (error) {
      showNotification('Ошибка обновления статуса', 'error')
    }
  }

  const columns = [
    { key: 'vacancy_title', title: 'Вакансия' },
    { 
      key: 'employee_name', 
      title: 'Соискатель', 
      render: (_, item) => `${item.employee_first_name} ${item.employee_last_name}`
    },
    { key: 'application_date', title: 'Дата', render: (v) => new Date(v).toLocaleDateString() },
    { 
      key: 'status', 
      title: 'Статус',
      render: (value, item) => (
        <div onClick={(e) => e.stopPropagation()}>
          <select
            value={value}
            onChange={(e) => handleStatusChange(item.application_id, e.target.value)}
            className={`border rounded px-2 py-1 text-sm ${
              value === 'accepted' ? 'bg-green-100 text-green-800' :
              value === 'rejected' ? 'bg-red-100 text-red-800' :
              value === 'reviewed' ? 'bg-blue-100 text-blue-800' :
              'bg-yellow-100 text-yellow-800'
            }`}
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )
    }
  ]

  const fetchResponses = async () => {
    if (!user?.profile?.employer_id) return;

    try {
      setLoading(true)
      const result = await responseService.getAll({
        page,
        limit: 10,
        employerId: user.profile.employer_id,
        status: filters.status || undefined,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo || undefined,
        search: filters.search || undefined
      })
      setResponses(result.data)
      setTotalItems(result.pagination.total)
    } catch (error) {
      showNotification('Ошибка загрузки заявок', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResponses()
  }, [page, user, filters])

  const handleFilterChange = (key, value) => {
    updateFilter(key, value)
    setPage(1)
  }

  const handleResetFilters = () => {
    clearAllFilters()
    setPage(1)
  }

  const filterConfig = [
    { key: 'status', label: 'Статус', type: 'select', options: STATUS_OPTIONS },
    { key: 'dateFrom', label: 'С даты', type: 'date' },
    { key: 'dateTo', label: 'По дату', type: 'date' }
  ]

  return (
    <div className="space-y-6 page">
      <div className="page-header">
        <h1>Отклики на мои вакансии</h1>
      </div>

      <SearchFilter
        filters={filterConfig}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <DataTable
        columns={columns}
        data={responses}
        loading={loading}
        onRowClick={handleView}
        emptyMessage="Откликов пока нет"
      />

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(totalItems / 10)}
        onPageChange={setPage}
      />

      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Детали отклика"
        size="large"
      >
        <ResponseDetails 
          response={viewResponse} 
          onClose={() => setIsViewModalOpen(false)} 
        />
      </Modal>
    </div>
  )
}
export default CompanyResponsesPage