import axios from 'axios'
import { API_BASE_URL } from '../utils/constants'
import { sanitizeObject, sanitizeSearchParams } from '../utils/sanitizers'

const API_URL = '/api'

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})


api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (config.data && typeof config.data === 'object') {
      config.data = sanitizeObject(config.data)
    }
    if (config.params) {
      config.params = sanitizeSearchParams(config.params)
    }
    return config
  },
  (error) => Promise.reject(error)
)


api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Произошла ошибка сервера'
    
    if (error.response?.data?.errors) {
      console.error('Validation Errors:', error.response.data.errors);
    }
    
    console.error('API Error:', message)
    return Promise.reject({ message, status: error.response?.status, errors: error.response?.data?.errors })
  }
)

export default api