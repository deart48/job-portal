import { useState, useEffect } from 'react'
import { userService } from '../services/userService'
import { DataTable } from '../components/common/DataTable'
import { Pagination } from '../components/common/Pagination'
import { SearchFilter } from '../components/common/SearchFilter'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { Modal } from '../components/common/Modal'
import { useFilter } from '../hooks/useFilter'

export const AdminUsersPage = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 })
  
  const { filters, updateFilter, clearAllFilters } = useFilter({
    search: '',
    role: '',
    status: ''
  })
  
  const [deleteId, setDeleteId] = useState(null)
  const [editUser, setEditUser] = useState(null)
  const [viewUser, setViewUser] = useState(null)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data, pagination: pag } = await userService.getAll({
        page: pagination.page,
        limit: pagination.limit,
        role: filters.role || undefined,
        status: filters.status || undefined,
        search: filters.search || undefined
      })
      setUsers(data)
      setPagination(pag)
    } catch (error) {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [pagination.page, filters])

  const handleDelete = async () => {
    if (deleteId) {
      try {
        await userService.delete(deleteId)
        fetchUsers()
        setDeleteId(null)
        if (viewUser) setViewUser(null)
      } catch (error) {
        alert('Ошибка удаления')
      }
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        role: editUser.role,
        status: editUser.status,
        username: editUser.username,
        email: editUser.email,
        profile: editUser.profile || {}
      };

      await userService.update(editUser.user_id, payload)
      setEditUser(null)
      fetchUsers()
    } catch (error) {
      alert('Ошибка обновления')
    }
  }

  const handleView = async (userId) => {
    console.log('handleView called with userId:', userId);
    if (!userId) {
      alert('Ошибка: ID пользователя не найден');
      return;
    }
    try {
      const user = await userService.getById(userId);
      console.log('Fetched user data:', user);
      
      const userData = user?.data || user;
      
      if (userData) {
        setViewUser(userData);
      } else {
        alert('Не удалось загрузить данные пользователя');
      }
    } catch (error) {
      console.error('Failed to fetch user details', error);
      alert('Ошибка получения данных пользователя');
    }
  };

  const handleFilterChange = (key, value) => {
    updateFilter(key, value)
    setPagination(p => ({ ...p, page: 1 }))
  }

  const handleResetFilters = () => {
    clearAllFilters()
    setPagination(p => ({ ...p, page: 1 }))
  }

  const filterConfig = [
    { 
      key: 'role', 
      label: 'Роль', 
      type: 'select', 
      options: [
        { value: 'admin', label: 'Администратор' },
        { value: 'employer', label: 'Работодатель' },
        { value: 'employee', label: 'Соискатель' }
      ] 
    },
    { 
      key: 'status', 
      label: 'Статус', 
      type: 'select', 
      options: [
        { value: 'active', label: 'Активен' },
        { value: 'inactive', label: 'Неактивен' },
        { value: 'blocked', label: 'Заблокирован' }
      ] 
    }
  ]

  const columns = [
    { key: 'user_id', label: 'ID' },
    { key: 'username', label: 'Имя' },
    { key: 'email', label: 'Email' },
    { 
      key: 'role', 
      label: 'Роль',
      render: (_, row) => (
        <span style={{ 
          padding: '4px 8px', 
          borderRadius: '4px', 
          background: row.role === 'admin' ? '#e74c3c' : (row.role === 'employer' ? '#f39c12' : '#3498db'),
          color: 'white',
          fontSize: '12px'
        }}>
          {row.role}
        </span>
      )
    },
    { 
      key: 'status', 
      label: 'Статус',
      render: (_, row) => (
         <span style={{ color: row.status === 'active' ? 'green' : 'red' }}>
           {row.status}
         </span>
      )
    },
    { 
      key: 'created_at', 
      label: 'Дата регистрации',
      render: (_, row) => new Date(row.created_at).toLocaleDateString()
    }
  ]

  const renderProfileDetails = () => {
    if (!viewUser) return null;
    const { profile, role } = viewUser;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>Основная информация</h3>
          <p><strong>ID:</strong> {viewUser.user_id}</p>
          <p><strong>Имя пользователя:</strong> {viewUser.username}</p>
          <p><strong>Email:</strong> {viewUser.email}</p>
          <p><strong>Роль:</strong> {role}</p>
          <p><strong>Статус:</strong> {viewUser.status}</p>
          <p><strong>Дата регистрации:</strong> {viewUser.created_at ? new Date(viewUser.created_at).toLocaleString() : '-'}</p>
        </div>

        {role === 'employee' && profile && (
          <div>
            <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>Профиль соискателя</h3>
            <p><strong>ФИО:</strong> {profile.first_name} {profile.last_name}</p>
            <p><strong>Телефон:</strong> {profile.phone}</p>
            <p><strong>Дата рождения:</strong> {profile.birth_date ? new Date(profile.birth_date).toLocaleDateString() : '-'} (Возраст: {profile.age})</p>
            <p><strong>Город:</strong> {profile.location}</p>
            <p><strong>Образование:</strong> {profile.education}</p>
            {profile.work_experience && profile.work_experience.length > 0 && (
               <div style={{ marginTop: '10px' }}>
                 <strong>Опыт работы:</strong>
                 <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                   {profile.work_experience.map((exp, idx) => (
                     <li key={idx} style={{ marginBottom: '5px' }}>
                       {exp.company_name} - {exp.position} ({exp.start_date ? new Date(exp.start_date).toLocaleDateString() : '-'} - {exp.end_date ? new Date(exp.end_date).toLocaleDateString() : 'по н.в.'})
                     </li>
                   ))}
                 </ul>
               </div>
            )}
          </div>
        )}

        {role === 'employer' && profile && (
          <div>
            <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>Профиль работодателя</h3>
            <p><strong>Название компании:</strong> {profile.company_name}</p>
            <p><strong>Индустрия:</strong> {profile.industry}</p>
            <p><strong>Телефон:</strong> {profile.phone}</p>
            <p><strong>Адрес:</strong> {profile.address}</p>
            <p><strong>Сайт:</strong> <a href={profile.website} target="_blank" rel="noopener noreferrer">{profile.website}</a></p>
            <p><strong>Статус верификации:</strong> {profile.verified ? '✅ Подтвержден' : '❌ Не подтвержден'}</p>
            <p><strong>Описание:</strong> {profile.company_description}</p>
            <p><strong>Количество вакансий:</strong> {profile.vacancies_count}</p>
          </div>
        )}

        {(!profile && role !== 'admin') && (
           <p style={{ fontStyle: 'italic', color: '#777' }}>Профиль не заполнен.</p>
        )}
      </div>
    );
  };

  const renderEditForm = () => {
    if (!editUser) return null;
    const isEmployee = editUser.role === 'employee';
    const isEmployer = editUser.role === 'employer';

    return (
      <form onSubmit={handleUpdate}>
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #ddd', paddingBottom: '5px' }}>Данные пользователя</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Имя</label>
              <input 
                value={editUser.username} 
                onChange={e => setEditUser({...editUser, username: e.target.value})}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Email</label>
              <input 
                value={editUser.email} 
                onChange={e => setEditUser({...editUser, email: e.target.value})}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Роль</label>
              <select 
                value={editUser.role} 
                onChange={e => setEditUser({...editUser, role: e.target.value})}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="employee">Соискатель</option>
                <option value="employer">Работодатель</option>
                <option value="admin">Администратор</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Статус</label>
              <select 
                value={editUser.status} 
                onChange={e => setEditUser({...editUser, status: e.target.value})}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="active">Активен</option>
                <option value="blocked">Заблокирован</option>
              </select>
            </div>
          </div>
        </div>

        {isEmployee && (
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #ddd', paddingBottom: '5px' }}>Профиль соискателя</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Имя (First Name)</label>
                <input 
                  value={editUser.profile?.first_name || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, first_name: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Фамилия</label>
                <input 
                  value={editUser.profile?.last_name || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, last_name: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Телефон</label>
                <input 
                  value={editUser.profile?.phone || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, phone: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Город</label>
                <input 
                  value={editUser.profile?.location || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, location: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
            </div>
            <div style={{ marginTop: '15px' }}>
               <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Образование</label>
               <input 
                  value={editUser.profile?.education || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, education: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
            </div>
          </div>
        )}

        {isEmployer && (
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #ddd', paddingBottom: '5px' }}>Профиль работодателя</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Название компании</label>
                <input 
                  value={editUser.profile?.company_name || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, company_name: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Индустрия</label>
                <input 
                  value={editUser.profile?.industry || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, industry: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Телефон</label>
                <input 
                  value={editUser.profile?.phone || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, phone: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Адрес</label>
                <input 
                  value={editUser.profile?.address || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, address: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
               <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Сайт</label>
                <input 
                  value={editUser.profile?.website || ''} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, website: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input 
                  type="checkbox"
                  id="verified-checkbox"
                  checked={!!editUser.profile?.verified} 
                  onChange={e => setEditUser({
                    ...editUser, 
                    profile: { ...editUser.profile, verified: e.target.checked ? 1 : 0 }
                  })}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
                <label htmlFor="verified-checkbox" style={{ fontSize: '14px', cursor: 'pointer' }}>
                  ✅ Подтвержденный профиль (Verified)
                </label>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setEditUser(null)} style={{ padding: '8px 16px', border: '1px solid #ddd', background: 'white', borderRadius: '4px' }}>Отмена</button>
            <button type="submit" style={{ padding: '8px 16px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px' }}>Сохранить</button>
        </div>
      </form>
    );
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Управление пользователями</h1>
      
      <SearchFilter
        filters={filterConfig}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <DataTable 
        data={users} 
        columns={columns} 
        loading={loading} 
        onRowClick={(row) => { handleView(row.user_id); }}
      />
      
      <Pagination 
        currentPage={pagination.page}
        totalPages={pagination.pages}
        onPageChange={(page) => setPagination(p => ({ ...p, page }))}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Удаление пользователя"
        message="Вы уверены? Это действие нельзя отменить."
      />

      <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title="Редактировать пользователя" size="large">
        {renderEditForm()}
      </Modal>

      <Modal isOpen={!!viewUser} onClose={() => setViewUser(null)} title="Информация о пользователе">
        {renderProfileDetails()}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
          <button 
            onClick={() => {
              setEditUser(viewUser);
              setViewUser(null);
            }} 
            style={{ padding: '8px 16px', background: '#f39c12', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            ✏️ Редактировать
          </button>
          <button 
            onClick={() => {
              setDeleteId(viewUser.user_id);
              setViewUser(null);
            }} 
            style={{ padding: '8px 16px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            🗑️ Удалить
          </button>
          <button 
            onClick={() => setViewUser(null)} 
            style={{ padding: '8px 16px', background: '#ddd', color: '#333', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Закрыть
          </button>
        </div>
      </Modal>
    </div>
  )
}