import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { statisticsService } from '../services/statisticsService'
import { vacancyService } from '../services/vacancyService'
import { formatSalary } from '../utils/formatters'
import { useAuth } from '../context/AuthContext'

export const HomePage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null)
  const [recentVacancies, setRecentVacancies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [summaryData, vacanciesData] = await Promise.all([
        statisticsService.getSummary(),
        vacancyService.getAll({ limit: 5, page: 1 })
      ])
      setStats(summaryData)
      setRecentVacancies(vacanciesData.data || [])
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = stats ? [
    { label: 'Активных вакансий', value: stats.activeVacancies || 0, icon: '💼', color: '#3498db' },
    { label: 'Соискателей', value: stats.totalApplicants || 0, icon: '👥', color: '#28a745' },
    { label: 'Работодателей', value: stats.totalEmployers || 0, icon: '🏢', color: '#17a2b8' },
    { label: 'Заявок сегодня', value: stats.todayApplications || 0, icon: '📝', color: '#ffc107' }
  ] : []

  const unauthenticatedQuickActions = [
    { to: '/statistics', icon: '📊', label: 'Статистика' },
    { to: '/vacancies', icon: '🔍', label: 'Просмотр вакансий' },
    { to: '/login', icon: '🔑', label: 'Авторизация' },
    { to: '/register', icon: '📝', label: 'Регистрация' }
  ];

  const employerQuickActions = [
    { to: '/my-vacancies', icon: '💼', label: 'Мои вакансии' },
    { to: '/my-company-responses', icon: '📥', label: 'Отклики компании' },
    { to: '/profile', icon: '👤', label: 'Профиль' },
    { to: '/vacancies', icon: '🔍', label: 'Просмотр вакансий' }
  ];

  const employeeQuickActions = [
    { to: '/vacancies', icon: '🔍', label: 'Просмотр вакансий' },
    { to: '/my-responses', icon: '📤', label: 'Мои отклики' },
    { to: '/statistics', icon: '📊', label: 'Статистика' },
    { to: '/profile', icon: '👤', label: 'Профиль' }
  ];

  const getQuickActions = () => {
    if (!user) return unauthenticatedQuickActions;
    if (user.role === 'employee') return employeeQuickActions;
    return employerQuickActions; // admin or employer
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Welcome */}
      <div style={{
        background: 'linear-gradient(135deg, #3498db, #2980b9)',
        color: 'white',
        padding: '40px',
        borderRadius: '16px',
        marginBottom: '30px',
        textAlign: 'center'
      }}>
        <h1 style={{ fontSize: '32px', marginBottom: '10px' }}>
          Добро пожаловать в систему "deartdevops.ru"
        </h1>
        <p style={{ fontSize: '18px', opacity: 0.9 }}>
          Управление вакансиями, соискателями и заявками
        </p>
      </div>

      {/* Stats */}
      {!loading && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          {statCards.map((stat, index) => (
            <div key={index} style={{
              background: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              borderLeft: `4px solid ${stat.color}`,
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <span style={{ fontSize: '40px' }}>{stat.icon}</span>
              <div>
                <div style={{ fontSize: '14px', color: '#6c757d' }}>{stat.label}</div>
                <div style={{ fontSize: '28px', fontWeight: 700 }}>{stat.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Recent Vacancies */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid #dee2e6'
          }}>
            <h2 style={{ fontSize: '20px', margin: 0 }}>Последние вакансии</h2>
            <Link to="/vacancies" style={{ color: '#3498db', textDecoration: 'none', fontSize: '14px' }}>
              Все вакансии →
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recentVacancies.length > 0 ? recentVacancies.map(vacancy => (
              <div key={vacancy.vacancy_id} style={{
                padding: '16px',
                background: '#f8f9fa',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{vacancy.title}</div>
                  <div style={{ fontSize: '14px', color: '#6c757d' }}>{vacancy.employer_name}</div>
                </div>
                <div style={{ fontWeight: 600, color: '#28a745' }}>
                  {vacancy.salary_min ? formatSalary(vacancy.salary_min) : 'Договорная'}
                </div>
              </div>
            )) : (
              <p style={{ color: '#6c757d', textAlign: 'center' }}>Вакансий пока нет</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{
            fontSize: '20px',
            margin: '0 0 20px 0',
            paddingBottom: '16px',
            borderBottom: '1px solid #dee2e6'
          }}>
            Быстрые действия
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {getQuickActions().map((action, index) => (
              <Link 
                key={index} 
                to={action.to} 
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '24px',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: '#333',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#3498db'
                  e.currentTarget.style.color = 'white'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#f8f9fa'
                  e.currentTarget.style.color = '#333'
                }}
              >
                <span style={{ fontSize: '32px', marginBottom: '10px' }}>{action.icon}</span>
                <span style={{ fontSize: '14px', fontWeight: 500, textAlign: 'center' }}>{action.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}