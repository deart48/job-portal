import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { EmployeeForm } from '../components/forms/EmployeeForm';
import { EmployerForm } from '../components/forms/EmployerForm';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { employeeService } from '../services/employeeService';
import { employerService } from '../services/employerService';

export const ProfilePage = () => {
  const { user, loading, logout, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading || !user) {
    return <div>Загрузка...</div>;
  }

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
    } catch (error) {
      alert('Ошибка при удалении аккаунта');
    }
  };

  const handleCreateProfile = async (data) => {
    try {
      let newProfile;
      
      if (user.role === 'employee') {
        newProfile = await employeeService.create(data);
      } else {
        newProfile = await employerService.create(data);
      }
      
      updateProfile({ profile: newProfile });
      setIsCreatingProfile(false);
    } catch (error) {
      console.error('Failed to create profile:', error);
      alert('Ошибка при создании профиля');
    }
  };

  const handleUpdateProfile = async (data) => {
    try {
      let updatedProfile;
      const profileId = user.role === 'employee' ? user.profile.employee_id : user.profile.employer_id;

      if (user.role === 'employee') {
        updatedProfile = await employeeService.update(profileId, data);
      } else {
        updatedProfile = await employerService.update(profileId, data);
      }

      updateProfile({ profile: updatedProfile });
      setIsEditing(false);
    } catch (error) {
       console.error('Failed to update profile:', error);
       alert('Ошибка при обновлении профиля');
    }
  };

  const renderProfileDetails = () => {
    if (user.role === 'admin') {
      return (
        <div style={{ textAlign: 'center', padding: '40px', background: '#f8f9fa', borderRadius: '8px' }}>
          <h3>Профиль администратора</h3>
          <p>У вас полные права доступа к системе.</p>
        </div>
      );
    }

    if (!user.profile) {
      return (
        <div style={{ textAlign: 'center', padding: '40px', background: '#f8f9fa', borderRadius: '8px' }}>
          <h3>У вас еще нет профиля {user.role === 'employee' ? 'соискателя' : 'работодателя'}</h3>
          <p>Создайте профиль, чтобы начать пользоваться сервисом.</p>
          <button 
            onClick={() => setIsCreatingProfile(true)}
            style={{ padding: '10px 20px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '10px' }}
          >
            Создать профиль
          </button>
        </div>
      );
    }

    if (user.role === 'employee') {
      const p = user.profile;
      return (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Мое резюме</h3>
            <button 
              onClick={() => setIsEditing(true)}
              style={{ padding: '6px 12px', background: '#f39c12', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Редактировать
            </button>
          </div>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            <p><strong>Имя:</strong> {p.first_name} {p.last_name}</p>
            <p><strong>Email:</strong> {p.email}</p>
            <p><strong>Телефон:</strong> {p.phone}</p>
            <p><strong>Образование:</strong> {p.education}</p>
            <p><strong>Город:</strong> {p.location}</p>
            {p.resume_url && <p><strong>Резюме:</strong> <a href={p.resume_url} target="_blank" rel="noreferrer">Скачать</a></p>}
          </div>
        </div>
      );
    } else {
      const p = user.profile;
      return (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Профиль компании</h3>
            <button 
              onClick={() => setIsEditing(true)}
              style={{ padding: '6px 12px', background: '#f39c12', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Редактировать
            </button>
          </div>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
               {p.logo_url && <img src={p.logo_url} alt="Logo" style={{ width: '60px', height: '60px', objectFit: 'contain' }} />}
               <h2 style={{ margin: 0 }}>{p.company_name}</h2>
            </div>
            <p><strong>Отрасль:</strong> {p.industry}</p>
            <p><strong>Описание:</strong> {p.company_description}</p>
            <p><strong>Сайт:</strong> <a href={p.website} target="_blank" rel="noreferrer">{p.website}</a></p>
            <p><strong>Адрес:</strong> {p.address}</p>
            <p><strong>Статус:</strong> {p.verified ? '✅ Верифицирован' : '⏳ На проверке'}</p>
          </div>
        </div>
      );
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Личный кабинет</h1>
        <button 
          onClick={logout}
          style={{ padding: '8px 16px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Выйти
        </button>
      </div>

      <div style={{ marginBottom: '30px', background: 'white', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #3498db' }}>
        <p><strong>Пользователь:</strong> {user.username}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Роль:</strong> {user.role === 'admin' ? 'Администратор' : (user.role === 'employee' ? 'Соискатель' : 'Работодатель')}</p>
      </div>

      {(isCreatingProfile || isEditing) && user.role !== 'admin' ? (
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px' }}>
          <h3>{isEditing ? 'Редактирование профиля' : 'Заполнение профиля'}</h3>
          {user.role === 'employee' ? (
            <EmployeeForm 
              initialData={isEditing ? user.profile : { email: user.email }} 
              onSubmit={isEditing ? handleUpdateProfile : handleCreateProfile} 
              onCancel={() => { setIsCreatingProfile(false); setIsEditing(false); }} 
            />
          ) : (
            <EmployerForm 
              initialData={isEditing ? user.profile : undefined}
              onSubmit={isEditing ? handleUpdateProfile : handleCreateProfile} 
              onCancel={() => { setIsCreatingProfile(false); setIsEditing(false); }} 
            />
          )}
        </div>
      ) : (
        renderProfileDetails()
      )}

      {user.role !== 'admin' && (
        <div style={{ marginTop: '40px', borderTop: '1px solid #dee2e6', paddingTop: '20px' }}>
          <h3 style={{ color: '#e74c3c' }}>Смерть</h3>
          <p style={{ fontSize: '14px', color: '#666' }}>Удаление аккаунта приведет к деактивации вашего профиля. Вы не сможете войти в систему.</p>
          <button 
            onClick={() => setIsDeleteDialogOpen(true)}
            style={{ padding: '10px 20px', background: '#fff', color: '#e74c3c', border: '1px solid #e74c3c', borderRadius: '4px', cursor: 'pointer' }}
          >
            Удалить аккаунт
          </button>
        </div>
      )}

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Удаление аккаунта"
        message="Вы уверены? Ваш аккаунт будет отключен, и вы потеряете доступ к системе."
        type="danger"
        confirmText="Удалить навсегда"
      />
    </div>
  );
};