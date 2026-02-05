import { useState, useEffect, useCallback } from 'react'
import { DataTable } from '../components/common/DataTable'
import { Pagination } from '../components/common/Pagination'
import { SearchFilter } from '../components/common/SearchFilter'
import { Modal } from '../components/common/Modal'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { VacancyForm } from '../components/forms/VacancyForm'
import { VacancyDetails } from '../components/forms/VacancyDetails'
import { vacancyService } from '../services/vacancyService'
import { employerService } from '../services/employerService'
import { skillService } from '../services/skillService'
import { usePagination } from '../hooks/usePagination'
import { useFilter } from '../hooks/useFilter'
import { useNotification } from '../context/NotificationContext'
import { formatSalary } from '../utils/formatters'
import { useAuth } from '../context/AuthContext'

const POSITION_TYPES = [
  { value: 'full-time', label: 'Полная занятость' },
  { value: 'part-time', label: 'Частичная занятость' }
]

export const VacanciesPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification()
  

  const [vacancies, setVacancies] = useState([])
  const [employers, setEmployers] = useState([])
  const [skills, setSkills] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [loading, setLoading] = useState(false)
  

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedVacancy, setSelectedVacancy] = useState(null)
  const [viewVacancy, setViewVacancy] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [sortConfig, setSortConfig] = useState({ key: 'posted_date', direction: 'desc' })


  const pagination = usePagination(totalItems)
  const { filters, updateFilter, clearAllFilters } = useFilter({
    search: '',
    position_type: '',
    salaryMin: '',
    salaryMax: '',
    location: ''
  })


  const loadVacancies = useCallback(async () => {
    setLoading(true)
    try {
      const response = await vacancyService.getAll({
        page: pagination.currentPage,
        limit: pagination.itemsPerPage,
        search: filters.search || undefined,
        position_type: filters.position_type || undefined,
        salaryMin: filters.salaryMin || undefined,
        salaryMax: filters.salaryMax || undefined,
        location: filters.location || undefined,
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction
      })
      
      setVacancies(response.data || [])
      setTotalItems(response.pagination?.total || 0)
    } catch (error) {
      showNotification('error', error.message || 'Ошибка загрузки вакансий')
    } finally {
      setLoading(false)
    }
  }, [pagination.currentPage, pagination.itemsPerPage, filters, sortConfig, showNotification])


  const loadReferences = useCallback(async () => {

    try {
      const empResponse = await employerService.getAll({ limit: 100 })
      setEmployers(empResponse.data || [])
    } catch (error) {

    }


    try {
      const skillsResponse = await skillService.getAll({ limit: 100 })
      setSkills(skillsResponse.data || [])
    } catch (error) {

    }
  }, [])

  useEffect(() => {
    loadVacancies()
  }, [loadVacancies])

  useEffect(() => {
    loadReferences()
  }, [loadReferences])

  const handleView = async (vacancy) => {
    setDetailsLoading(true)
    setIsViewModalOpen(true)
    try {
      const fullVacancy = await vacancyService.getById(vacancy.vacancy_id)
      setViewVacancy(fullVacancy)
    } catch (error) {
      showNotification('error', 'Не удалось загрузить детали вакансии')
      setIsViewModalOpen(false)
    } finally {
      setDetailsLoading(false)
    }
  }

  const handleRowClick = (vacancy) => {
    handleView(vacancy)
  }


  const columns = [
    { 
      key: 'title', 
      title: 'Название',
      render: (value) => (
        <span 
          style={{ color: '#3498db', fontWeight: '500' }}
        >
          {value}
        </span>
      )
    },
    { key: 'employer_name', title: 'Работодатель' },
    { 
      key: 'salary', 
      title: 'Зарплата',
      render: (_, item) => {
        if (item.salary_min && item.salary_max) {
          return `${formatSalary(item.salary_min)} - ${formatSalary(item.salary_max)}`
        }
        if (item.salary_min) return `от ${formatSalary(item.salary_min)}`
        if (item.salary_max) return `до ${formatSalary(item.salary_max)}`
        return 'Не указана'
      }
    },
    {
      key: 'position_type',
      title: 'Тип',
      render: (value) => POSITION_TYPES.find(t => t.value === value)?.label || value
    },
    {
      key: 'location',
      title: 'Город'
    },
    {
      key: 'status',
      title: 'Статус',
      render: (value) => (
        <span className={`status-badge ${value === 'open' ? 'active' : 'inactive'}`}>
          {value === 'open' ? 'Открыта' : value}
        </span>
      )
    }
  ]


  const filterConfig = [
    {
      key: 'position_type',
      label: 'Тип занятости',
      type: 'select',
      options: POSITION_TYPES
    },
    {
      key: 'salaryMin',
      label: 'Зарплата от',
      type: 'number',
      placeholder: '0'
    },
    {
      key: 'salaryMax',
      label: 'Зарплата до',
      type: 'number',
      placeholder: '0'
    },
    {
      key: 'location',
      label: 'Город',
      type: 'text',
      placeholder: 'Например, Москва'
    }
  ]

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  }

  const handleCreate = () => {
    setSelectedVacancy(null)
    setIsModalOpen(true)
  }

  const handleEdit = (vacancy) => {
    setSelectedVacancy(vacancy)
    setIsModalOpen(true)
  }

  const handleDelete = (vacancy) => {
    setSelectedVacancy(vacancy)
    setIsDeleteDialogOpen(true)
  }

  const handleFormSubmit = async (data) => {
    setFormLoading(true)
    try {
      if (selectedVacancy) {
        await vacancyService.update(selectedVacancy.vacancy_id, data)
        showNotification('success', 'Вакансия успешно обновлена')
      } else {
        await vacancyService.create(data)
        showNotification('success', 'Вакансия успешно создана')
      }
      setIsModalOpen(false)
      loadVacancies()
    } catch (error) {
      showNotification('error', error.message || 'Ошибка сохранения')
    } finally {
      setFormLoading(false)
    }
  }

  const handleConfirmDelete = async () => {
    try {
      await vacancyService.delete(selectedVacancy.vacancy_id)
      showNotification('success', `Вакансия "${selectedVacancy.title}" удалена`)
      loadVacancies()
    } catch (error) {
      showNotification('error', error.message || 'Ошибка удаления')
    }
  }

  const handleFilterChange = (key, value) => {
    updateFilter(key, value)
    pagination.resetPagination()
  }

  const canEdit = user && user.role === 'admin';

  return (
    <div className="page">
      <div className="page-header">
        <h1>Вакансии</h1>
        {canEdit && (
          <button className="btn btn-primary" onClick={handleCreate}>
            + Добавить вакансию
          </button>
        )}
      </div>

      <SearchFilter
        filters={filterConfig}
        values={filters}
        onChange={handleFilterChange}
        onReset={() => {
          clearAllFilters()
          pagination.resetPagination()
        }}
      />

      <DataTable
        columns={columns}
        data={vacancies}
        loading={loading}
        onSort={handleSort}
        sortConfig={sortConfig}
        onRowClick={handleRowClick}
        emptyMessage="Вакансии не найдены"
      />

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        itemsPerPage={pagination.itemsPerPage}
        totalItems={totalItems}
        onPageChange={pagination.goToPage}
        onItemsPerPageChange={pagination.changeItemsPerPage}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedVacancy ? 'Редактирование вакансии' : 'Новая вакансия'}
        size="large"
      >
        <VacancyForm
          initialData={selectedVacancy}
          employers={employers}
          skills={skills}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
          loading={formLoading}
        />
      </Modal>

      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Информация о вакансии"
        size="large"
      >
        <VacancyDetails 
          vacancy={viewVacancy} 
          user={user}
          loading={detailsLoading}
          onClose={() => setIsViewModalOpen(false)} 
          onEdit={canEdit ? (v) => {
            setIsViewModalOpen(false);
            handleEdit(v);
          } : undefined}
          onDelete={canEdit ? (v) => {
            setIsViewModalOpen(false);
            handleDelete(v);
          } : undefined}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Удаление вакансии"
        message={`Вы уверены, что хотите удалить вакансию "${selectedVacancy?.title}"?`}
        type="danger"
        confirmText="Удалить"
      />
    </div>
  )
}