import { formatSalary, formatDate } from '../../utils/formatters'
import { useState } from 'react'
import { responseService } from '../../services/responseService'
import { useNotification } from '../../context/NotificationContext'

export const VacancyDetails = ({ vacancy, user, onClose, onEdit, onDelete, loading }) => {
  const { showNotification } = useNotification()
  const [applying, setApplying] = useState(false)

  if (loading) return <div style={{ padding: '20px', textAlign: 'center' }}>Загрузка...</div>
  if (!vacancy) return null

  const handleApply = async () => {
    if (!user || !user.profile || !user.profile.employee_id) {
      showNotification('error', 'Необходимо заполнить профиль соискателя')
      return
    }

    setApplying(true)
    try {
      await responseService.create({
        vacancy_id: vacancy.vacancy_id,
        employee_id: user.profile.employee_id
      })
      showNotification('success', 'Отклик успешно отправлен')
      onClose()
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Ошибка отправки отклика')
    } finally {
      setApplying(false)
    }
  }

  return (
    <div style={{ padding: '0 20px 20px' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '20px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '8px', color: '#2c3e50' }}>{vacancy.title}</h2>
        <div style={{ color: '#7f8c8d', fontSize: '16px' }}>
          {vacancy.employer_name} • {vacancy.location}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        <div>
          <section style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#34495e' }}>Описание вакансии</h3>
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: '#2c3e50' }}>
              {vacancy.description}
            </div>
          </section>

          <section style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#34495e' }}>Требования</h3>
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: '#2c3e50' }}>
              {vacancy.requirements}
            </div>
          </section>

          {vacancy.skills && vacancy.skills.length > 0 && (
            <section style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#34495e' }}>Ключевые навыки</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {vacancy.skills.map(skill => (
                  <span 
                    key={skill.skill_id}
                    style={{
                      background: '#e9ecef',
                      color: '#495057',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '14px'
                    }}
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', height: 'fit-content' }}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>Зарплата</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#27ae60' }}>
              {vacancy.salary_min && vacancy.salary_max 
                ? `${formatSalary(vacancy.salary_min)} - ${formatSalary(vacancy.salary_max)}`
                : (vacancy.salary_min ? `от ${formatSalary(vacancy.salary_min)}` : 'Не указана')}
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>Тип занятости</div>
            <div style={{ fontWeight: '500' }}>
              {vacancy.position_type === 'full-time' ? 'Полная занятость' : 'Частичная занятость'}
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>Опубликовано</div>
            <div>{formatDate(vacancy.posted_date)}</div>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>Статус</div>
            <div style={{ 
              display: 'inline-block',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '14px',
              background: vacancy.status === 'open' ? '#d4edda' : '#f8d7da',
              color: vacancy.status === 'open' ? '#155724' : '#721c24'
            }}>
              {vacancy.status === 'open' ? 'Открыта' : 'Закрыта'}
            </div>
          </div>

          {user && user.role === 'employee' && vacancy.status === 'open' && (
            <button
              onClick={handleApply}
              disabled={applying}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '10px',
                background: '#2ecc71',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: applying ? 'not-allowed' : 'pointer',
                opacity: applying ? 0.7 : 1
              }}
            >
              {applying ? 'Отправка...' : 'Откликнуться'}
            </button>
          )}

          {user && (onEdit || onDelete) && (
             <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
               {onEdit && (
                 <button 
                   onClick={() => onEdit(vacancy)}
                   style={{ flex: 1, padding: '8px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                 >
                   Редактировать
                 </button>
               )}
               {onDelete && (
                 <button 
                   onClick={() => onDelete(vacancy)}
                   style={{ flex: 1, padding: '8px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                 >
                   Удалить
                 </button>
               )}
             </div>
          )}
        </div>
      </div>
    </div>
  )
}