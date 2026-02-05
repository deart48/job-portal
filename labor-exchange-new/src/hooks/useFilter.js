import { useState, useCallback } from 'react'

export const useFilter = (initialFilters = {}) => {
  const [filters, setFilters] = useState(initialFilters)

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }, [])

  const clearFilter = useCallback((key) => {
    setFilters(prev => {
      const newFilters = { ...prev }
      delete newFilters[key]
      return newFilters
    })
  }, [])

  const clearAllFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [initialFilters])

  const getActiveFilters = useCallback(() => {
    return Object.entries(filters).filter(([_, value]) => 
      value !== '' && value !== null && value !== undefined
    )
  }, [filters])

  return {
    filters,
    updateFilter,
    clearFilter,
    clearAllFilters,
    getActiveFilters,
    hasActiveFilters: getActiveFilters().length > 0
  }
}