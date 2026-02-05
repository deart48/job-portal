export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100]
export const DEFAULT_ITEMS_PER_PAGE = 20

export const EDUCATION_LEVELS = [
  { value: 'secondary', label: 'Среднее' },
  { value: 'vocational', label: 'Среднее профессиональное' },
  { value: 'bachelor', label: 'Бакалавриат' },
  { value: 'master', label: 'Магистратура' },
  { value: 'phd', label: 'Аспирантура/PhD' }
]

export const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Полная занятость' },
  { value: 'part-time', label: 'Частичная занятость' },
  { value: 'remote', label: 'Удалённая работа' },
  { value: 'internship', label: 'Стажировка' }
]