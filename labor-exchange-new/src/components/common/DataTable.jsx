import { escapeHtml } from '../../utils/sanitizers'

export const DataTable = ({
  columns,
  data,
  onEdit,
  onDelete,
  onSort,
  sortConfig = { key: null, direction: 'asc' },
  loading,
  emptyMessage = 'Данные не найдены',
  onRowClick
}) => {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6c757d' }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid #dee2e6',
          borderTopColor: '#3498db',
          borderRadius: '50%',
          margin: '0 auto 16px',
          animation: 'spin 1s linear infinite'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p>Загрузка данных...</p>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6c757d' }}>
        <p>{emptyMessage}</p>
      </div>
    )
  }

  const renderCell = (item, column) => {
    const value = item[column.key]
    if (column.render) {
      return column.render(value, item)
    }
    if (typeof value === 'string') {
      return escapeHtml(value)
    }
    return value ?? '-'
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      overflow: 'hidden'
    }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {columns.map(column => (
              <th
                key={column.key}
                onClick={() => onSort && onSort(column.key)}
                style={{
                  padding: '14px 16px',
                  textAlign: 'left',
                  background: '#f8f9fa',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  color: '#6c757d',
                  borderBottom: '1px solid #dee2e6',
                  width: column.width,
                  cursor: onSort ? 'pointer' : 'default',
                  userSelect: 'none'
                }}
              >
                {column.title}
                {onSort && sortConfig.key === column.key && (
                  <span style={{ marginLeft: '5px' }}>
                    {sortConfig.direction === 'asc' ? '▲' : '▼'}
                  </span>
                )}
              </th>
            ))}
            {(onEdit || onDelete) && (
              <th style={{
                padding: '14px 16px',
                textAlign: 'center',
                background: '#f8f9fa',
                fontWeight: 600,
                fontSize: '13px',
                textTransform: 'uppercase',
                color: '#6c757d',
                borderBottom: '1px solid #dee2e6',
                width: '120px'
              }}>
                Действия
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr
              key={item.id || index}
              style={{ 
                borderBottom: '1px solid #dee2e6',
                cursor: onRowClick ? 'pointer' : 'default' 
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f8f9fa'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
              onClick={() => onRowClick && onRowClick(item)} 
            >
              {columns.map(column => (
                <td key={column.key} style={{ padding: '14px 16px', fontSize: '14px' }}>
                  {renderCell(item, column)}
                </td>
              ))}
              {(onEdit || onDelete) && (
                <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                  {onEdit && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onEdit(item); }} 
                      style={{
                        padding: '6px 10px',
                        margin: '0 4px',
                        background: '#17a2b8',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                      title="Редактировать"
                    >
                      ✏️
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete(item); }} 
                      style={{
                        padding: '6px 10px',
                        margin: '0 4px',
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                      title="Удалить"
                    >
                      🗑️
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}