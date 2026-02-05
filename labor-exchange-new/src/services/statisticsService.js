import api from './api'

export const statisticsService = {
  getSummary: async () => {
    const response = await api.get('/statistics/summary')
    return response.data
  },

  getVacancyStats: async () => {
    const response = await api.get('/statistics/vacancies')
    return response.data
  },

  getApplicationStats: async () => {
    const response = await api.get('/statistics/applications')
    return response.data
  },

  getSalaryStats: async () => {
    const response = await api.get('/statistics/salaries')
    return response.data
  }
}