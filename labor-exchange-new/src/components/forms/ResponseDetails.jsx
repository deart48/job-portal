export const ResponseDetails = ({ response, onClose, onDelete, onEdit }) => {
  if (!response) return null;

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

  const sectionStyle = {
    background: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px'
  }

  const getStatusLabel = (status) => {
    const map = {
      'pending': 'Ожидает',
      'reviewed': 'Просмотрено',
      'accepted': 'Принято',
      'rejected': 'Отклонено',
      'withdrawn': 'Отозвано'
    };
    return map[status] || status;
  }

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 10px 0', color: '#3498db' }}>Отклик на вакансию</h2>
        <div style={{ fontSize: '18px', fontWeight: '500', color: '#495057' }}>
          {response.vacancy_title}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div style={detailStyle}>
          <span style={labelStyle}>Соискатель</span>
          <span style={valueStyle}>
            {response.employee_first_name} {response.employee_last_name}
          </span>
        </div>

        <div style={detailStyle}>
          <span style={labelStyle}>Дата отклика</span>
          <span style={valueStyle}>
            {new Date(response.application_date).toLocaleDateString()}
          </span>
        </div>

        <div style={detailStyle}>
          <span style={labelStyle}>Статус</span>
          <span className={`status-badge ${
            response.status === 'accepted' ? 'active' : 
            response.status === 'rejected' ? 'inactive' : 
            response.status === 'reviewed' ? 'primary' : 'warning'
          }`} style={{ display: 'inline-block', marginTop: '4px' }}>
            {getStatusLabel(response.status)}
          </span>
        </div>

        {response.resume_url && (
          <div style={detailStyle}>
            <span style={labelStyle}>Резюме</span>
            <a href={response.resume_url} target="_blank" rel="noreferrer" style={{ color: '#3498db' }}>
              Скачать резюме
            </a>
          </div>
        )}
      </div>

      {response.message_to_employer && (
        <div style={sectionStyle}>
          <span style={labelStyle}>Сопроводительное сообщение</span>
          <div style={{ ...valueStyle, whiteSpace: 'pre-wrap' }}>
            {response.message_to_employer}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
        {onDelete && (
          <button 
            onClick={() => onDelete(response)}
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
            onClick={() => onEdit(response)}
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