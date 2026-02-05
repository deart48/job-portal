import { useState, useEffect, useCallback } from 'react'
import { DataTable } from '../components/common/DataTable'
import { Pagination } from '../components/common/Pagination'
import { SearchFilter } from '../components/common/SearchFilter'
import { Modal } from '../components/common/Modal'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { EmployerForm } from '../components/forms/EmployerForm'
import { employerService } from '../services/employerService'
import { usePagination } from '../hooks/usePagination'
import { useFilter } from '../hooks/useFilter'
import { useNotification } from '../context/NotificationContext'
import { useAuth } from '../context/AuthContext'

const INDUSTRIES = [
  { value: 'IT', label: 'IT' },
  { value: 'Finance', label: 'Финансы' },
  { value: 'Retail', label: 'Торговля' },
  { value: 'Manufacturing', label: 'Производство' },
  { value: 'Energy', label: 'Энергетика' },
  { value: 'Transport', label: 'Транспорт' },
  { value: 'Telecom', label: 'Телеком' },
  { value: 'Media', label: 'Медиа' },
  { value: 'E-commerce', label: 'E-commerce' }
]

export const EmployersPage = () => {
  const { user } = useAuth();
  const isAdmin = user && user.role === 'admin';
  const { showNotification } = useNotification()
  
  const [employers, setEmployers] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedEmployer, setSelectedEmployer] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })

  const pagination = usePagination(totalItems)
  const { filters, updateFilter, clearAllFilters } = useFilter({ search: '', industry: '', verified: '' })

  const loadEmployers = useCallback(async () => {
    setLoading(true)
    try {
      const response = await employerService.getAll({
        page: pagination.currentPage,
        limit: pagination.itemsPerPage,
        search: filters.search || undefined,
        industry: filters.industry || undefined,
        verified: filters.verified || undefined,
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction
      })
      setEmployers(response.data || [])
      setTotalItems(response.pagination?.total || 0)
    } catch (error) {
      showNotification('error', error.message || 'Ошибка загрузки')
    } finally {
      setLoading(false)
    }
  }, [pagination.currentPage, pagination.itemsPerPage, filters, sortConfig, showNotification])

  useEffect(() => { loadEmployers() }, [loadEmployers])

  const columns = [
    { key: 'company_name', title: 'Компания' },
    { key: 'industry', title: 'Отрасль', render: (v) => INDUSTRIES.find(i => i.value === v)?.label || v },
    { key: 'website', title: 'Сайт', render: (v) => v ? <a href={v} target="_blank" rel="noreferrer">{v}</a> : '-' },
    { key: 'phone', title: 'Телефон' },
    { key: 'address', title: 'Адрес' },
    { key: 'vacancies_count', title: 'Вакансий', render: (v) => v || 0 },
    { key: 'verified', title: 'Статус', render: (v) => <span className={`status-badge ${v ? 'active' : 'inactive'}`}>{v ? 'Верифицирован' : 'Не проверен'}</span> }
  ]

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  }

  const handleCreate = () => { setSelectedEmployer(null); setIsModalOpen(true) }
  const handleEdit = (employer) => { setSelectedEmployer(employer); setIsModalOpen(true) }
  const handleDelete = (employer) => { setSelectedEmployer(employer); setIsDeleteDialogOpen(true) }

  const handleFormSubmit = async (data) => {
    setFormLoading(true)
    try {
      if (selectedEmployer) {
        await employerService.update(selectedEmployer.employer_id, data)
        showNotification('success', 'Работодатель обновлён')
      } else {
        await employerService.create(data)
        showNotification('success', 'Работодатель добавлен')
      }
      setIsModalOpen(false)
      loadEmployers()
    } catch (error) {
      showNotification('error', error.message || 'Ошибка сохранения')
    } finally {
      setFormLoading(false)
    }
  }

  const handleConfirmDelete = async () => {
    try {
      await employerService.delete(selectedEmployer.employer_id)
      showNotification('success', 'Работодатель удалён')
      loadEmployers()
    } catch (error) {
      showNotification('error', error.message || 'Ошибка удаления')
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Работодатели</h1>
        {isAdmin && <button className="btn btn-primary" onClick={handleCreate}>+ Добавить</button>}
      </div>

      <SearchFilter 
        filters={[
          { key: 'industry', label: 'Отрасль', type: 'select', options: INDUSTRIES },
          { key: 'verified', label: 'Статус', type: 'select', options: [{ value: '1', label: 'Верифицирован' }, { value: '0', label: 'Не проверен' }] }
        ]} 
        values={filters} 
        onChange={(k, v) => { updateFilter(k, v); pagination.resetPagination() }} 
        onReset={() => { clearAllFilters(); pagination.resetPagination() }} 
      />

      <DataTable columns={columns} data={employers} loading={loading} onEdit={isAdmin ? handleEdit : undefined} onDelete={isAdmin ? handleDelete : undefined} onSort={handleSort} sortConfig={sortConfig} />

      <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} itemsPerPage={pagination.itemsPerPage} totalItems={totalItems} onPageChange={pagination.goToPage} onItemsPerPageChange={pagination.changeItemsPerPage} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedEmployer ? 'Редактирование' : 'Новый работодатель'} size="large">
        <EmployerForm initialData={selectedEmployer} onSubmit={handleFormSubmit} onCancel={() => setIsModalOpen(false)} loading={formLoading} />
      </Modal>

      <ConfirmDialog isOpen={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)} onConfirm={handleConfirmDelete} title="Удаление" message={`Удалить ${selectedEmployer?.company_name}?`} type="danger" />
    </div>
  )
}