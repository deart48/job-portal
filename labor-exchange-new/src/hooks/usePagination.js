import { useState, useMemo } from 'react'
import { DEFAULT_ITEMS_PER_PAGE } from '../utils/constants'

export const usePagination = (totalItems, initialPage = 1, initialLimit = DEFAULT_ITEMS_PER_PAGE) => {
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [itemsPerPage, setItemsPerPage] = useState(initialLimit)

  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage) || 1
  }, [totalItems, itemsPerPage])

  const goToPage = (page) => {
    const pageNumber = Math.max(1, Math.min(page, totalPages))
    setCurrentPage(pageNumber)
  }

  const nextPage = () => goToPage(currentPage + 1)
  const prevPage = () => goToPage(currentPage - 1)

  const changeItemsPerPage = (newLimit) => {
    setItemsPerPage(newLimit)
    setCurrentPage(1)
  }

  const resetPagination = () => setCurrentPage(1)

  return {
    currentPage,
    itemsPerPage,
    totalPages,
    goToPage,
    nextPage,
    prevPage,
    changeItemsPerPage,
    resetPagination,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1
  }
}