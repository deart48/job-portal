import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { NotificationProvider } from './context/NotificationContext'
import { AuthProvider, useAuth } from './context/AuthContext'

// Страницы
import { HomePage } from './pages/HomePage'
import { VacanciesPage } from './pages/VacanciesPage'
import EmployeesPage from './pages/EmployeesPage'
import { EmployersPage } from './pages/EmployersPage'
import ResponsesPage from './pages/ResponsesPage'
import SkillsPage from './pages/SkillsPage'
import { StatisticsPage } from './pages/StatisticsPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ProfilePage } from './pages/ProfilePage'
import { AdminUsersPage } from './pages/AdminUsersPage'
import MyResponsesPage from './pages/MyResponsesPage'
import MyVacanciesPage from './pages/MyVacanciesPage'
import CompanyResponsesPage from './pages/CompanyResponsesPage'


function Layout({ children }) {
  const { user } = useAuth();
  const isAdmin = user && user.role === 'admin';
  
  const allMenuItems = [
    { path: '/', label: 'Главная', icon: '🏠' },
    { path: '/statistics', label: 'Статистика', icon: '📊' },
    { path: '/vacancies', label: 'Вакансии', icon: '💼', adminMove: true },
    // { path: '/employees', label: 'Соискатели', icon: '👥', adminMove: true },
    { path: '/employers', label: 'Работодатели', icon: '🏢' },
    { path: '/responses', label: 'Отклики', icon: '📝', adminMove: true},
    { path: '/skills', label: 'Навыки', icon: '📋', adminMove: true }
  ]

  const mainNavItems = allMenuItems.filter(item => {
    if (!isAdmin && ['/employees', '/responses'].includes(item.path)) return false;
    if (!user && item.path === '/skills') return false;
    return !isAdmin || !item.adminMove;
  });
  const adminNavItems = [
    { path: '/admin/users', label: 'Пользователи', icon: '👥' },
    ...allMenuItems.filter(item => item.adminMove && item.path !== '/employees')
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{
        width: '250px',
        background: 'white',
        borderRight: '1px solid #dee2e6',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        overflowY: 'auto'
      }}>
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #dee2e6',
          background: 'linear-gradient(135deg, #ca0606c6, #2980b9)',
          color: 'white'
        }}>
          <h2 style={{ fontSize: '20px', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ display: 'flex' }}> {/* display: flex убирает лишние отступы у svg */}
            <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="35" height="35" viewBox="0 0 40 40">
            <path fill="#b6dcfe" d="M12.5,38.5l3-2.25v-24.5l-3-2.25H25c2.25,0,6.933,0,10.084,4.742C36.688,16.567,37.5,19.847,37.5,24 v0.517C37.307,38.5,28.366,38.5,25,38.5H12.5z M18.5,36.5l6.865,0c3.936,0,8.135-0.966,8.135-12.5c0-4.441-0.526-7.316-1.76-9.613 c-1.753-2.891-4.491-2.891-5.962-2.891L18.5,11.5V36.5z"></path><path fill="#4788c7" d="M25,10c2.163,0,6.664,0,9.677,4.534C36.218,16.766,37,19.951,37,24l0,0.503 C36.814,38,28.231,38,25,38H14l1.6-1.2l0.4-0.3V36V12v-0.5l-0.4-0.3L14,10H25 M18,37h1h6l0.178,0l0.188,0C29.85,37,34,35.425,34,24 c0-4.53-0.544-7.475-1.819-9.849l-0.012-0.023l-0.014-0.022c-1.886-3.109-4.807-3.109-6.376-3.109l-0.413,0.002L25,11h-6h-1v1v24 V37 M25,9H11l4,3v24l-4,3h14c3.2,0,12.8,0,13-14.483c0-0.207,0-0.31,0-0.517c0-4.655-1-7.862-2.5-10.034C32.2,9,27.3,9,25,9L25,9z M19,36V12h6c0.248,0,0.509-0.004,0.779-0.004c1.803,0,4.024,0.161,5.521,2.627c1,1.862,1.7,4.411,1.7,9.376 c0,11.774-4.53,12-7.634,12c-0.124,0-0.246,0-0.366,0H19L19,36z"></path><path fill="#b6dcfe" d="M3.5,30.5l3-2.25V3.75l-3-2.25H16c2.25,0,6.933,0,10.084,4.742C27.688,8.567,28.5,11.847,28.5,16 v0.517C28.307,30.5,19.366,30.5,16,30.5H3.5z M9.5,28.5H16c3.233,0,8.5,0,8.5-12.5c0-4.441-0.526-7.316-1.76-9.613 C21.143,3.5,18.048,3.5,16,3.5H9.5V28.5z"></path><path fill="#4788c7" d="M16,2c2.163,0,6.664,0,9.677,4.534C27.218,8.766,28,11.951,28,16l0,0.503C27.814,30,19.231,30,16,30 H5l1.6-1.2L7,28.5V28V4V3.5L6.6,3.2L5,2H16 M9,29h1h6h0.087C19.202,29,25,29,25,16c0-4.53-0.544-7.475-1.825-9.86 C21.438,3,18.034,3,16,3h-6H9v1v24V29 M16,1H2l4,3v24l-4,3h14c3.2,0,12.8,0,13-14.483c0-0.207,0-0.31,0-0.517 c0-4.655-1-7.862-2.5-10.034C23.2,1,18.3,1,16,1L16,1z M10,28V4h6c2.377,0,4.926,0.141,6.3,2.624C23.3,8.486,24,11.034,24,16 c0,11.945-4.81,12-7.913,12c-0.029,0-0.058,0-0.087,0H10L10,28z"></path><path fill="#b6dcfe" d="M16 26H18V32H16z"></path><path fill="#4788c7" d="M15 26H16V32H15zM18 26H19V32H18z"></path>
            {/* <circle cx="12" cy="12" r="10" stroke="black" strokeWidth="2"/> */}
        </svg>
    </span> DD
          </h2>
        </div>
        <nav style={{ padding: '10px 0' }}>
          {mainNavItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 20px',
                textDecoration: 'none',
                color: isActive ? '#3498db' : '#333',
                background: isActive ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid #3498db' : '3px solid transparent',
                transition: 'all 0.2s'
              })}
            >
              <span style={{ fontSize: '18px' }}>{item.icon}</span>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>{item.label}</span>
            </NavLink>
          ))}
          
          {isAdmin && (
            <div style={{ marginTop: '20px' }}>
              <div style={{ padding: '0 20px', fontSize: '12px', textTransform: 'uppercase', color: '#999', marginBottom: '5px' }}>Администрирование</div>
              {adminNavItems.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 20px',
                    textDecoration: 'none',
                    color: isActive ? '#e74c3c' : '#c0392b',
                    background: isActive ? 'rgba(231, 76, 60, 0.1)' : 'transparent',
                    borderLeft: isActive ? '3px solid #e74c3c' : '3px solid transparent'
                  })}
                >
                  <span style={{ fontSize: '18px' }}>{item.icon}</span>
                  <span style={{ fontSize: '14px', fontWeight: 500 }}>{item.label}</span>
                </NavLink>
              ))}
            </div>
          )}

          <div style={{ borderTop: '1px solid #eee', margin: '10px 0', paddingTop: '10px' }}>
            {user ? (
               <>
                 <NavLink
                   to="/profile"
                   style={({ isActive }) => ({
                     display: 'flex',
                     alignItems: 'center',
                     gap: '12px',
                     padding: '14px 20px',
                     textDecoration: 'none',
                     color: isActive ? '#3498db' : '#333',
                     background: isActive ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                     borderLeft: isActive ? '3px solid #3498db' : '3px solid transparent'
                   })}
                 >
                   <span style={{ fontSize: '18px' }}>👤</span>
                   <span style={{ fontSize: '14px', fontWeight: 500 }}>Кабинет ({user.username})</span>
                 </NavLink>
                 {user.role === 'employee' && (
                   <NavLink
                     to="/my-responses"
                     style={({ isActive }) => ({
                       display: 'flex',
                       alignItems: 'center',
                       gap: '12px',
                       padding: '14px 20px',
                       textDecoration: 'none',
                       color: isActive ? '#3498db' : '#333',
                       background: isActive ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                       borderLeft: isActive ? '3px solid #3498db' : '3px solid transparent'
                     })}
                   >
                     <span style={{ fontSize: '18px' }}>📤</span>
                     <span style={{ fontSize: '14px', fontWeight: 500 }}>Мои отклики</span>
                   </NavLink>
                 )}
                 {user.role === 'employer' && (
                   <>
                     <NavLink
                       to="/my-vacancies"
                       style={({ isActive }) => ({
                         display: 'flex',
                         alignItems: 'center',
                         gap: '12px',
                         padding: '14px 20px',
                         textDecoration: 'none',
                         color: isActive ? '#3498db' : '#333',
                         background: isActive ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                         borderLeft: isActive ? '3px solid #3498db' : '3px solid transparent'
                       })}
                     >
                       <span style={{ fontSize: '18px' }}>💼</span>
                       <span style={{ fontSize: '14px', fontWeight: 500 }}>Мои вакансии</span>
                     </NavLink>
                     <NavLink
                       to="/my-company-responses"
                       style={({ isActive }) => ({
                         display: 'flex',
                         alignItems: 'center',
                         gap: '12px',
                         padding: '14px 20px',
                         textDecoration: 'none',
                         color: isActive ? '#3498db' : '#333',
                         background: isActive ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                         borderLeft: isActive ? '3px solid #3498db' : '3px solid transparent'
                       })}
                     >
                       <span style={{ fontSize: '18px' }}>📥</span>
                       <span style={{ fontSize: '14px', fontWeight: 500 }}>Отклики компании</span>
                     </NavLink>
                   </>
                 )}
               </>
            ) : (
              <NavLink
              to="/login"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 20px',
                textDecoration: 'none',
                color: isActive ? '#3498db' : '#333',
                background: isActive ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid #3498db' : '3px solid transparent'
              })}
            >
              <span style={{ fontSize: '18px' }}>🔑</span>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>Войти</span>
            </NavLink>
            )}
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{
        flex: 1,
        marginLeft: '250px',
        background: '#f5f6fa',
        minHeight: '100vh'
      }}>
        {children}
      </main>
    </div>
  )
}

function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/statistics" element={<StatisticsPage />} />
              <Route path="/vacancies" element={<VacanciesPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/employers" element={<EmployersPage />} />
              <Route path="/responses" element={<ResponsesPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/my-responses" element={<MyResponsesPage />} />
              <Route path="/my-vacancies" element={<MyVacanciesPage />} />
              <Route path="/my-company-responses" element={<CompanyResponsesPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AuthProvider>
    </NotificationProvider>
  )
}

export default App