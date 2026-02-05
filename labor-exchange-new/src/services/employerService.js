import api from './api'

export const employerService = {
  getAll: async (params = {}) => {
    const response = await api.get('/employers', { params })
    return response
  },

  getById: async (id) => {
    const response = await api.get(`/employers/${id}`)
    return response.data
  },

  create: async (data) => {
    const response = await api.post('/employers', data)
    return response.data
  },

  update: async (id, data) => {
    const response = await api.put(`/employers/${id}`, data)
    return response.data
  },

  delete: async (id) => {
    await api.delete(`/employers/${id}`)
    return true
  }
}