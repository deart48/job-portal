import { useForm } from 'react-hook-form'
import { useEffect } from 'react'

export const EmployeeForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  loading
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: initialData ? {
      ...initialData,
      birth_date: initialData.birth_date ? initialData.birth_date.substring(0, 10) : ''
    } : {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      birth_date: '',
      location: '',
      resume_url: '',
      education: '',
      user_id: ''
    }
  })

  useEffect(() => {
    if (initialData) {
      reset({
        ...initialData,
        birth_date: initialData.birth_date ? initialData.birth_date.substring(0, 10) : ''
      })
    }
  }, [initialData, reset])

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #dee2e6', borderRadius: '8px', fontSize: '14px' }
  const errorInputStyle = { ...inputStyle, borderColor: '#dc3545' }
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: 500, fontSize: '14px' }
  const formGroupStyle = { marginBottom: '20px' }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={formGroupStyle}>
          <label style={labelStyle}>Имя *</label>
          <input
            type="text"
            style={errors.first_name ? errorInputStyle : inputStyle}
            {...register('first_name', { required: 'Имя обязательно' })}
          />
          {errors.first_name && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.first_name.message}</span>}
        </div>

        <div style={formGroupStyle}>
          <label style={labelStyle}>Фамилия *</label>
          <input
            type="text"
            style={errors.last_name ? errorInputStyle : inputStyle}
            {...register('last_name', { required: 'Фамилия обязательна' })}
          />
          {errors.last_name && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.last_name.message}</span>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={formGroupStyle}>
          <label style={labelStyle}>Email *</label>
          <input
            type="email"
            style={errors.email ? errorInputStyle : inputStyle}
            {...register('email', { required: 'Email обязателен' })}
          />
          {errors.email && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.email.message}</span>}
        </div>

        <div style={formGroupStyle}>
          <label style={labelStyle}>Телефон *</label>
          <input
            type="tel"
            style={errors.phone ? errorInputStyle : inputStyle}
            {...register('phone', { required: 'Телефон обязателен' })}
          />
          {errors.phone && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.phone.message}</span>}
        </div>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Дата рождения *</label>
        <input
          type="date"
          style={errors.birth_date ? errorInputStyle : inputStyle}
          {...register('birth_date', { required: 'Дата рождения обязательна' })}
        />
        {errors.birth_date && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.birth_date.message}</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={formGroupStyle}>
          <label style={labelStyle}>Город</label>
          <input
            type="text"
            style={inputStyle}
            {...register('location')}
          />
        </div>

        <div style={formGroupStyle}>
          <label style={labelStyle}>Образование</label>
          <select style={inputStyle} {...register('education')}>
            <option value="">Не указано</option>
            <option value="Высшее">Высшее</option>
            <option value="Среднее специальное">Среднее специальное</option>
            <option value="Магистр">Магистр</option>
            <option value="Бакалавр">Бакалавр</option>
            <option value="Кандидат наук">Кандидат наук</option>
          </select>
        </div>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Ссылка на резюме</label>
        <input
          type="url"
          style={inputStyle}
          {...register('resume_url')}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>Отмена</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Сохранение...' : (initialData ? 'Сохранить' : 'Создать')}
        </button>
      </div>
    </form>
  )
}