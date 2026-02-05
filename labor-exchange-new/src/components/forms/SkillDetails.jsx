export const SkillDetails = ({ skill, onClose, onEdit, onDelete }) => {
  if (!skill) return null;

  const detailStyle = {
    marginBottom: '15px'
  }

  const labelStyle = {
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: '4px',
    display: 'block'
  }

  const valueStyle = {
    fontSize: '16px',
    color: '#212529',
    lineHeight: '1.5'
  }

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 10px 0', color: '#3498db' }}>{skill.skill_name}</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div style={detailStyle}>
          <span style={labelStyle}>Категория</span>
          <span style={valueStyle}>
            {skill.category}
          </span>
        </div>

        <div style={detailStyle}>
          <span style={labelStyle}>Используется в вакансиях</span>
          <span style={valueStyle}>
            {skill.vacancies_count || 0}
          </span>
        </div>

        <div style={detailStyle}>
          <span style={labelStyle}>Используется соискателями</span>
          <span style={valueStyle}>
            {skill.employees_count || 0}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
        {onDelete && (
          <button 
            onClick={() => onDelete(skill)}
            style={{
              padding: '10px 20px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Удалить
          </button>
        )}
        {onEdit && (
          <button 
            onClick={() => onEdit(skill)}
            style={{
              padding: '10px 20px',
              background: '#17a2b8',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Редактировать
          </button>
        )}
        <button 
          onClick={onClose}
          style={{
            padding: '10px 20px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
}