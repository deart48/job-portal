import { useState, useEffect, useCallback } from 'react'
import { DataTable } from '../components/common/DataTable'
import { Pagination } from '../components/common/Pagination'
import { SearchFilter } from '../components/common/SearchFilter'
import { Modal } from '../components/common/Modal'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { VacancyForm } from '../components/forms/VacancyForm'
import { VacancyDetails } from '../components/forms/VacancyDetails'
import { vacancyService } from '../services/vacancyService'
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

const MyVacanciesPage = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification()
  
  const [vacancies, setVacancies] = useState([])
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

  const pagination = usePagination(totalItems)
  const { filters, updateFilter, clearAllFilters } = useFilter({
    search: '',
    status: ''
  })

  const filterConfig = [
    { 
      key: 'status', 
      label: 'Статус', 
      type: 'select', 
      options: [
        { value: 'open', label: 'Открыта' },
        { value: 'closed', label: 'Закрыта' },
        { value: 'draft', label: 'Черновик' },
        { value: 'archived', label: 'Архив' }
      ] 
    }
  ]

  useEffect(() => {
    const loadSkills = async () => {
      try {
        const response = await skillService.getAll({ limit: 100 })
        setSkills(response.data || [])
      } catch (error) {
        
      }
    }
    loadSkills()
  }, [])

  const loadVacancies = useCallback(async () => {
    if (!user?.profile?.employer_id) return;

    setLoading(true)
    try {
      const response = await vacancyService.getAll({
        page: pagination.currentPage,
        limit: pagination.itemsPerPage,
        employerId: user.profile.employer_id,
        search: filters.search || undefined,
        status: filters.status || undefined
      })
      
      setVacancies(response.data || [])
      setTotalItems(response.pagination?.total || 0)
    } catch (error) {
      showNotification('error', error.message || 'Ошибка загрузки вакансий')
    } finally {
      setLoading(false)
    }
  }, [pagination.currentPage, pagination.itemsPerPage, user, showNotification])

  useEffect(() => {
    loadVacancies()
  }, [loadVacancies])

  const handleCreate = () => {
    setSelectedVacancy(null)
    setIsModalOpen(true)
  }

  const handleEdit = async (vacancy) => {
    setFormLoading(true)
    try {
      const fullVacancy = await vacancyService.getById(vacancy.vacancy_id)
      setSelectedVacancy(fullVacancy)
      setIsModalOpen(true)
    } catch (error) {
      showNotification('error', 'Не удалось загрузить данные вакансии')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = (vacancy) => {
    setSelectedVacancy(vacancy)
    setIsDeleteDialogOpen(true)
  }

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
      showNotification('success', 'Вакансия удалена')
      loadVacancies()
    } catch (error) {
      showNotification('error', error.message || 'Ошибка удаления')
    }
  }

  const columns = [
    { 
      key: 'title', 
      title: 'Название',
      render: (value, item) => (
        <span style={{ fontWeight: '500' }}>{value}</span>
      )
    },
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
      key: 'status',
      title: 'Статус',
      render: (value) => (
        <span className={`status-badge ${value === 'open' ? 'active' : 'inactive'}`}>
          {value === 'open' ? 'Открыта' : 
           value === 'closed' ? 'Закрыта' : 
           value === 'draft' ? 'Черновик' : 'Архив'}
        </span>
      )
    },
    { key: 'applications_count', title: 'Откликов', render: (v) => v || 0 }
  ]

  const myEmployerList = user?.profile ? [user.profile] : [];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Мои вакансии</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Добавить вакансию
        </button>
      </div>

      <SearchFilter 
        filters={filterConfig}
        values={filters}
        onChange={(k, v) => { updateFilter(k, v); pagination.resetPagination() }}
        onReset={() => { clearAllFilters(); pagination.resetPagination() }}
      />

      <DataTable
        columns={columns}
        data={vacancies}
        loading={loading}
        onRowClick={handleView}
        emptyMessage="У вас пока нет вакансий"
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
          initialData={selectedVacancy || { employer_id: user?.profile?.employer_id }}
          employers={myEmployerList}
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
          onEdit={(v) => {
            setIsViewModalOpen(false);
            handleEdit(v);
          }}
          onDelete={(v) => {
            setIsViewModalOpen(false);
            handleDelete(v);
          }}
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

export default MyVacanciesPage