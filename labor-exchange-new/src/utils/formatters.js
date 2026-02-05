export const formatDate = (date) => {
  if (!date) return '-'
  try {
    return new Date(date).toLocaleDateString('ru-RU')
  } catch {
    return '-'
  }
}

export const formatSalary = (salary) => {
  if (!salary && salary !== 0) return 'Не указана'
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0
  }).format(salary)
}

export const formatPhone = (phone) => {
  if (!phone) return '-'
  return phone
}

export const APPLICATION_STATUSES = {
  pending: { label: 'На рассмотрении', color: '#ffc107' },
  approved: { label: 'Одобрена', color: '#28a745' },
  rejected: { label: 'Отклонена', color: '#dc3545' },
  interview: { label: 'Собеседование', color: '#17a2b8' }
}