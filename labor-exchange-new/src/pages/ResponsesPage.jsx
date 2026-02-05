import React, { useState, useEffect } from 'react'
import { responseService } from '../services/responseService'
import { DataTable } from '../components/common/DataTable'
import { Modal } from '../components/common/Modal'
import { ResponseDetails } from '../components/forms/ResponseDetails'
import { ResponseForm } from '../components/forms/ResponseForm'
import { SearchFilter } from '../components/common/SearchFilter'
import { Pagination } from '../components/common/Pagination'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { useDebounce } from '../hooks/useDebounce'
import { useNotification } from '../context/NotificationContext'
import { useFilter } from '../hooks/useFilter'
import { useAuth } from '../context/AuthContext'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Ожидает' },
  { value: 'reviewed', label: 'Просмотрено' },
  { value: 'accepted', label: 'Принято' },
  { value: 'rejected', label: 'Отклонено' },
  { value: 'withdrawn', label: 'Отозвано' }
]

const ResponsesPage = () => {
  const { user } = useAuth();
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [selectedResponse, setSelectedResponse] = useState(null)
  
  const [viewResponse, setViewResponse] = useState(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [responseToEdit, setResponseToEdit] = useState(null)

  const { filters, updateFilter, clearAllFilters } = useFilter({
    status: '',
    search: '',
    dateFrom: '',
    dateTo: ''
  })

  const { showNotification } = useNotification()

  const canEditStatus = user && (user.role === 'admin' || user.role === 'employer');
  const canDelete = user && user.role === 'admin';

  const handleView = (response) => {
    setViewResponse(response)
    setIsViewModalOpen(true)
  }

  const handleEdit = (response) => {
    setResponseToEdit(response)
    setIsEditModalOpen(true)
  }

  const handleEditSubmit = async (data) => {
    try {
      await responseService.update(responseToEdit.application_id, data)
      showNotification('Отклик обновлён', 'success')
      setIsEditModalOpen(false)
      fetchResponses()
    } catch (error) {
      showNotification('Ошибка обновления', 'error')
    }
  }

  const columns = [
    { key: 'vacancy_title', title: 'Вакансия' },
    { key: 'employee_first_name', title: 'Имя соискателя' },
    { key: 'employee_last_name', title: 'Фамилия соискателя' },
    { key: 'application_date', title: 'Дата' },
    { 
      key: 'status', 
      title: 'Статус',
      render: (value, item) => (
        <div onClick={(e) => e.stopPropagation()}>
          <select
            value={value}
            onChange={(e) => handleStatusChange(item.application_id, e.target.value)}
            disabled={!canEditStatus}
            className={`border rounded px-2 py-1 text-sm ${
              value === 'accepted' ? 'bg-green-100 text-green-800' :
              value === 'rejected' ? 'bg-red-100 text-red-800' :
              value === 'reviewed' ? 'bg-blue-100 text-blue-800' :
              value === 'withdrawn' ? 'bg-gray-100 text-gray-800' :
              'bg-yellow-100 text-yellow-800'
            }`}
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )
    },
    { key: 'message_to_employer', title: 'Сообщение' }
  ]

  const fetchResponses = async () => {
    try {
      setLoading(true)
      const result = await responseService.getAll({
        page,
        limit: 10,
        status: filters.status || undefined,
        search: filters.search || undefined,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo || undefined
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
  }, [page, filters.status])

  const handleStatusChange = async (id, newStatus) => {
    try {
      await responseService.updateStatus(id, newStatus)
      showNotification('Статус обновлён', 'success')
      fetchResponses()
    } catch (error) {
      showNotification('Ошибка обновления статуса', 'error')
    }
  }

  const handleDeleteClick = (response) => {
    setSelectedResponse(response)
    setIsConfirmOpen(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      await responseService.delete(selectedResponse.application_id)
      showNotification('Заявка удалена', 'success')
      fetchResponses()
    } catch (error) {
      showNotification('Ошибка удаления', 'error')
    } finally {
      setIsConfirmOpen(false)
      setSelectedResponse(null)
    }
  }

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
    { key: 'dateFrom', label: 'Дата от', type: 'date' },
    { key: 'dateTo', label: 'Дата до', type: 'date' }
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Отклики</h1>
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
          onDelete={canDelete ? (r) => {
            setIsViewModalOpen(false);
            handleDeleteClick(r);
          } : undefined}
          onEdit={canEditStatus ? (r) => {
            setIsViewModalOpen(false);
            handleEdit(r);
          } : undefined}
        />
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Редактирование отклика"
      >
        <ResponseForm
          initialData={responseToEdit}
          onSubmit={handleEditSubmit}
          onCancel={() => setIsEditModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Удаление заявки"
        message="Вы уверены, что хотите удалить эту заявку?"
      />
    </div>
  )
}

export default ResponsesPage