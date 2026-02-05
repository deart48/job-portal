import React, { useState, useEffect } from 'react'
import { skillService } from '../services/skillService'
import { DataTable } from '../components/common/DataTable'
import { Modal } from '../components/common/Modal'
import { SkillForm } from '../components/forms/SkillForm'
import { SkillDetails } from '../components/forms/SkillDetails'
import { SearchFilter } from '../components/common/SearchFilter'
import { Pagination } from '../components/common/Pagination'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { useDebounce } from '../hooks/useDebounce'
import { useNotification } from '../context/NotificationContext'
import { useFilter } from '../hooks/useFilter'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = [
  { value: 'it', label: 'IT и программирование' },
  { value: 'engineering', label: 'Инженерия' },
  { value: 'medicine', label: 'Медицина' },
  { value: 'education', label: 'Образование' },
  { value: 'finance', label: 'Финансы' },
  { value: 'marketing', label: 'Маркетинг' },
  { value: 'sales', label: 'Продажи' },
  { value: 'hr', label: 'HR' },
  { value: 'design', label: 'Дизайн' },
  { value: 'other', label: 'Другое' }
]

const SkillsPage = () => {
  const { user } = useAuth();
  const isAdmin = user && user.role === 'admin';

  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [selectedSkill, setSelectedSkill] = useState(null)
  const [viewSkill, setViewSkill] = useState(null)
  
  const { filters, updateFilter, clearAllFilters } = useFilter({
    search: '',
    category: ''
  })

  const debouncedSearch = useDebounce(filters.search, 500)
  const { showNotification } = useNotification()

  const columns = [
    { key: 'skill_name', title: 'Название' },
    { key: 'category', title: 'Категория' },
    { key: 'vacancies_count', title: 'Вакансий' },
    { key: 'employees_count', title: 'Соискателей' }
  ]

  const fetchSkills = async () => {
    try {
      setLoading(true)
      const response = await skillService.getAll({
        page,
        limit: 10,
        search: debouncedSearch,
        category: filters.category
      })
      setSkills(response.data)
      setTotalItems(response.pagination.total)
    } catch (error) {
      showNotification('Ошибка загрузки навыков', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSkills()
  }, [page, debouncedSearch, filters.category])

  const handleEdit = (skill) => {
    setSelectedSkill(skill)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (skill) => {
    setSelectedSkill(skill)
    setIsConfirmOpen(true)
  }

  const handleView = (skill) => {
    setViewSkill(skill)
    setIsViewModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      await skillService.delete(selectedSkill.skill_id)
      showNotification('Навык удалён', 'success')
      fetchSkills()
    } catch (error) {
      showNotification('Ошибка удаления', 'error')
    } finally {
      setIsConfirmOpen(false)
      setSelectedSkill(null)
    }
  }

  const handleSubmit = async (data) => {
    try {
      if (selectedSkill) {
        await skillService.update(selectedSkill.skill_id, data)
        showNotification('Навык обновлён', 'success')
      } else {
        await skillService.create(data)
        showNotification('Навык создан', 'success')
      }
      setIsModalOpen(false)
      fetchSkills()
    } catch (error) {
      showNotification('Ошибка сохранения', 'error')
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedSkill(null)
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
    { key: 'category', label: 'Категория', type: 'select', options: CATEGORIES }
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 style={{ margin:'30px' }} className="text-2xl font-bold">Навыки</h1>
        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Добавить навык
          </button>
        )}
      </div>

      <SearchFilter 
        filters={filterConfig}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <DataTable
        columns={columns}
        data={skills}
        loading={loading}
        onRowClick={handleView}
      />

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(totalItems / 10)}
        onPageChange={setPage}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedSkill ? 'Редактировать навык' : 'Новый навык'}
      >
        <SkillForm
          initialData={selectedSkill}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>

      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Информация о навыке"
      >
        <SkillDetails
          skill={viewSkill}
          onClose={() => setIsViewModalOpen(false)}
          onEdit={isAdmin ? (s) => { setIsViewModalOpen(false); handleEdit(s); } : undefined}
          onDelete={isAdmin ? (s) => { setIsViewModalOpen(false); handleDeleteClick(s); } : undefined}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Удаление навыка"
        message={`Вы уверены, что хотите удалить навык "${selectedSkill?.skill_name}"?`}
      />
    </div>
  )
}

export default SkillsPage