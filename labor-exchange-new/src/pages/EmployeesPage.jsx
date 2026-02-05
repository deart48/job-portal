import React, { useState, useEffect } from 'react'
import { employeeService } from '../services/employeeService'
import { DataTable } from '../components/common/DataTable'
import { Modal } from '../components/common/Modal'
import { EmployeeForm } from '../components/forms/EmployeeForm'
import { SearchFilter } from '../components/common/SearchFilter'
import { Pagination } from '../components/common/Pagination'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { useDebounce } from '../hooks/useDebounce'
import { useNotification } from '../context/NotificationContext'
import { useFilter } from '../hooks/useFilter'
import { EDUCATION_LEVELS } from '../utils/constants'

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  
  const { filters, updateFilter, clearAllFilters } = useFilter({
    search: '',
    education: '',
    location: ''
  })
  
  const debouncedSearch = useDebounce(filters.search, 500)
  const { showNotification } = useNotification()

  const columns = [
    { key: 'last_name', title: 'Фамилия' },
    { key: 'first_name', title: 'Имя' },
    { key: 'email', title: 'Email' },
    { key: 'phone', title: 'Телефон' },
    { key: 'age', title: 'Возраст' },
    { key: 'location', title: 'Город' },
    { key: 'education', title: 'Образование' },
    { key: 'applications_count', title: 'Откликов' }
  ]

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const response = await employeeService.getAll({
        page,
        limit: 10,
        search: debouncedSearch,
        education: filters.education,
        location: filters.location
      })
      setEmployees(response.data)
      setTotalItems(response.pagination.total)
    } catch (error) {
      showNotification('Ошибка загрузки соискателей', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [page, debouncedSearch, filters.education, filters.location])

  const handleEdit = (employee) => {
    setSelectedEmployee(employee)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (employee) => {
    setSelectedEmployee(employee)
    setIsConfirmOpen(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      await employeeService.delete(selectedEmployee.employee_id)
      showNotification('Соискатель удалён', 'success')
      fetchEmployees()
    } catch (error) {
      showNotification('Ошибка удаления', 'error')
    } finally {
      setIsConfirmOpen(false)
      setSelectedEmployee(null)
    }
  }

  const handleSubmit = async (data) => {
    try {
      if (selectedEmployee) {
        await employeeService.update(selectedEmployee.employee_id, data)
        showNotification('Данные обновлены', 'success')
      } else {
        await employeeService.create(data)
        showNotification('Соискатель создан', 'success')
      }
      setIsModalOpen(false)
      fetchEmployees()
    } catch (error) {
      showNotification('Ошибка сохранения', 'error')
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedEmployee(null)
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
    { key: 'location', label: 'Город', type: 'text', placeholder: 'Город' },
    { key: 'education', label: 'Образование', type: 'select', options: EDUCATION_LEVELS }
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Соискатели</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Добавить соискателя
        </button>
      </div>

      <SearchFilter 
        filters={filterConfig}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <DataTable
        columns={columns}
        data={employees}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(totalItems / 10)}
        onPageChange={setPage}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedEmployee ? 'Редактировать соискателя' : 'Новый соискатель'}
      >
        <EmployeeForm
          initialData={selectedEmployee}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Удаление соискателя"
        message={`Вы уверены, что хотите удалить соискателя "${selectedEmployee?.first_name} ${selectedEmployee?.last_name}"?`}
      />
    </div>
  )
}

export default EmployeesPage