import api from './api'

export const vacancyService = {
  getAll: async (params = {}) => {
    const response = await api.get('/vacancies', { params })
    return response
  },

  getById: async (id) => {
    const response = await api.get(`/vacancies/${id}`)
    return response.data
  },

  create: async (data) => {
    const response = await api.post('/vacancies', data)
    return response.data
  },

  update: async (id, data) => {
    const response = await api.put(`/vacancies/${id}`, data)
    return response.data
  },

  delete: async (id) => {
    await api.delete(`/vacancies/${id}`)
    return true
  }
}