import { useState, useEffect } from 'react'
import { useDebounce } from '../../hooks/useDebounce'
import { sanitizeHTML } from '../../utils/sanitizers'

export const SearchFilter = ({
  filters = [],
  values,
  onChange,
  onReset
}) => {
  const [searchTerm, setSearchTerm] = useState(values.search || '')
  const debouncedSearch = useDebounce(searchTerm, 300)

  useEffect(() => {
    if (debouncedSearch !== values.search) {
      onChange('search', debouncedSearch)
    }
  }, [debouncedSearch])

  const handleSearchInput = (e) => {
    const sanitized = sanitizeHTML(e.target.value)
    setSearchTerm(sanitized)
  }

  const handleFilterChange = (key, value) => {
    const sanitized = typeof value === 'string' ? sanitizeHTML(value) : value
    onChange(key, sanitized)
  }

  const handleReset = () => {
    setSearchTerm('')
    onReset()
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '8px',
      padding: '20px',
      marginBottom: '20px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', maxWidth: '500px' }}>
          <input
            type="text"
            placeholder="Поиск..."
            value={searchTerm}
            onChange={handleSearchInput}
            style={{
              flex: 1,
              borderRadius: '8px 0 0 8px',
              borderRight: 'none'
            }}
            maxLength={100}
          />
          <button
            style={{
              padding: '10px 20px',
              background: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '0 8px 8px 0',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            🔍
          </button>
        </div>
      </div>
      
      {filters.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end' }}>
          {filters.map(filter => (
            <div key={filter.key} style={{ minWidth: '150px', flex: 1, maxWidth: '200px' }}>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 500,
                color: '#6c757d',
                marginBottom: '6px',
                textTransform: 'uppercase'
              }}>
                {filter.label}
              </label>
              {filter.type === 'select' ? (
                <select
                  value={values[filter.key] || ''}
                  onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                >
                  <option value="">Все</option>
                  {filter.options.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              ) : filter.type === 'number' ? (
                <input
                  type="number"
                  value={values[filter.key] || ''}
                  onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                  placeholder={filter.placeholder}
                  min={filter.min}
                  max={filter.max}
                />
              ) : filter.type === 'date' ? (
                <input
                  type="date"
                  value={values[filter.key] || ''}
                  onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                />
              ) : (
                <input
                  type="text"
                  value={values[filter.key] || ''}
                  onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                  placeholder={filter.placeholder}
                  maxLength={filter.maxLength || 50}
                />
              )}
            </div>
          ))}
          
          <button
            className="btn btn-secondary"
            onClick={handleReset}
          >
            Сбросить
          </button>
        </div>
      )}
    </div>
  )
}