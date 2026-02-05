export const Pagination = ({
  currentPage,
  totalPages,
  itemsPerPage,
  totalItems,
  onPageChange,
  onItemsPerPageChange
}) => {
  if (totalPages <= 1) return null

  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 5
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2))
    let end = Math.min(totalPages, start + maxVisible - 1)
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1)
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    return pages
  }

  const buttonStyle = (isActive = false) => ({
    minWidth: '36px',
    height: '36px',
    padding: '0 12px',
    border: '1px solid #dee2e6',
    background: isActive ? '#3498db' : 'white',
    color: isActive ? 'white' : '#333',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  })

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px 20px',
      background: 'white',
      borderRadius: '8px',
      marginTop: '16px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      flexWrap: 'wrap',
      gap: '16px'
    }}>
      <div style={{ fontSize: '14px', color: '#6c757d' }}>
        Показано {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} из {totalItems}
      </div>
      
      <div style={{ display: 'flex', gap: '4px' }}>
        <button
          style={buttonStyle()}
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
        >
          ⏮️
        </button>
        <button
          style={buttonStyle()}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ◀️
        </button>
        
        {getPageNumbers().map(page => (
          <button
            key={page}
            style={buttonStyle(page === currentPage)}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ))}
        
        <button
          style={buttonStyle()}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          ▶️
        </button>
        <button
          style={buttonStyle()}
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          ⏭️
        </button>
      </div>
    </div>
  )
}