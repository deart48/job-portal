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
  { value: 'rejected', label: 'Отклонено' },
  { value: 'withdrawn', label: 'Отозвано' }
]

const MyResponsesPage = () => {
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

  const columns = [
    { key: 'vacancy_title', title: 'Вакансия' },
    { key: 'application_date', title: 'Дата', render: (v) => new Date(v).toLocaleDateString() },
    { 
      key: 'status', 
      title: 'Статус',
      render: (value) => {
        const map = {
          'pending': 'Ожидает',
          'reviewed': 'Просмотрено',
          'accepted': 'Принято',
          'rejected': 'Отклонено',
          'withdrawn': 'Отозвано'
        };
        const colorMap = {
          'accepted': 'active',
          'rejected': 'inactive',
          'reviewed': 'primary',
          'withdrawn': 'secondary',
          'pending': 'warning'
        };
        return (
          <span className={`status-badge ${colorMap[value] || 'secondary'}`}>
            {map[value] || value}
          </span>
        )
      }
    }
  ]

  const fetchResponses = async () => {
    if (!user?.profile?.employee_id) return;

    try {
      setLoading(true)
      const result = await responseService.getAll({
        page,
        limit: 10,
        employeeId: user.profile.employee_id,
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
        <h1>Мои отклики</h1>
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
        emptyMessage="Вы еще не откликались на вакансии"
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
export default MyResponsesPage