import { useState, useEffect } from 'react'
import { statisticsService } from '../services/statisticsService'
import { useNotification } from '../context/NotificationContext'

export const StatisticsPage = () => {
  const { showNotification } = useNotification()
  
  const [summary, setSummary] = useState(null)
  const [vacancyStats, setVacancyStats] = useState([])
  const [applicationStats, setApplicationStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStatistics()
  }, [])

  const loadStatistics = async () => {
    setLoading(true)
    try {
      const [summaryData, vacancyData, applicationData] = await Promise.all([
        statisticsService.getSummary(),
        statisticsService.getVacancyStats(),
        statisticsService.getApplicationStats()
      ])
      
      setSummary(summaryData)
      setVacancyStats(vacancyData || [])
      setApplicationStats(applicationData || [])
    } catch (error) {
      showNotification('error', 'Ошибка загрузки статистики')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="page" style={{ textAlign: 'center', padding: '60px' }}>
        <p>Загрузка статистики...</p>
      </div>
    )
  }

  const stats = summary ? [
    { label: 'Всего вакансий', value: summary.totalVacancies, icon: '💼', color: '#3498db' },
    { label: 'Активных вакансий', value: summary.activeVacancies, icon: '✅', color: '#28a745' },
    { label: 'Пользователей', value: summary.totalApplicants, icon: '👥', color: '#17a2b8' },
    { label: 'Работодателей', value: summary.totalEmployers, icon: '🏢', color: '#6c757d' },
    { label: 'Трудоустроено', value: summary.employed, icon: '🎉', color: '#28a745' },
    { label: 'Средняя зарплата', value: summary.avgSalary ? `${summary.avgSalary.toLocaleString('ru-RU')} ₽` : '-', icon: '💰', color: '#e74c3c' }
  ] : []

  return (
    <div className="page">
      <h1 style={{ marginBottom: '30px' }}>📊 Статистика биржи труда</h1>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '20px', 
        marginBottom: '30px' 
      }}>
        {stats.map((stat, i) => (
          <div key={i} style={{ 
            background: 'white', 
            padding: '24px', 
            borderRadius: '12px', 
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${stat.color}`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#6c757d', marginBottom: '8px' }}>{stat.label}</div>
                <div style={{ fontSize: '28px', fontWeight: 700 }}>{stat.value}</div>
              </div>
              <span style={{ fontSize: '32px' }}>{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          <h2 style={{ marginBottom: '20px', fontSize: '18px' }}>Вакансии по специальностям</h2>
          {vacancyStats.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {vacancyStats.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#f8f9fa', borderRadius: '8px' }}>
                  <span>{item.specialty}</span>
                  <span style={{ fontWeight: 600, color: '#3498db' }}>{item.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#6c757d' }}>Нет данных</p>
          )}
        </div>

      </div>
    </div>
  )
}