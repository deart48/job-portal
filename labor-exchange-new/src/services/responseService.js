import api from './api'

export const responseService = {
  getAll: async (params = {}) => {
    const response = await api.get('/responses', { params })
    return response
  },

  getById: async (id) => {
    const response = await api.get(`/responses/${id}`)
    return response.data
  },

  create: async (data) => {
    const response = await api.post('/responses', data)
    return response.data
  },

  update: async (id, data) => {
    const response = await api.put(`/responses/${id}`, data)
    return response.data
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/responses/${id}/status`, { status })
    return response.data
  },

  delete: async (id) => {
    await api.delete(`/responses/${id}`)
    return true
  }
}