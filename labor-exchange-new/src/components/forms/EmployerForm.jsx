import { useForm } from 'react-hook-form'
import { useEffect } from 'react'

const INDUSTRIES = [
  { value: 'IT', label: 'IT и разработка' },
  { value: 'Finance', label: 'Финансы и банки' },
  { value: 'Manufacturing', label: 'Производство' },
  { value: 'Retail', label: 'Розничная торговля' },
  { value: 'Healthcare', label: 'Здравоохранение' },
  { value: 'Education', label: 'Образование' },
  { value: 'Construction', label: 'Строительство' },
  { value: 'Logistics', label: 'Логистика' },
  { value: 'Other', label: 'Другое' }
]

export const EmployerForm = ({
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
    defaultValues: initialData || {
      company_name: '',
      company_description: '',
      industry: '',
      website: '',
      phone: '',
      address: '',
      logo_url: '',
      user_id: ''
    }
  })

  useEffect(() => {
    if (initialData) reset(initialData)
  }, [initialData, reset])

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #dee2e6', borderRadius: '8px', fontSize: '14px' }
  const errorInputStyle = { ...inputStyle, borderColor: '#dc3545' }
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: 500, fontSize: '14px' }
  const formGroupStyle = { marginBottom: '20px' }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div style={formGroupStyle}>
        <label style={labelStyle}>Название компании *</label>
        <input
          type="text"
          style={errors.company_name ? errorInputStyle : inputStyle}
          {...register('company_name', { required: 'Название обязательно' })}
        />
        {errors.company_name && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.company_name.message}</span>}
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Отрасль</label>
        <select style={inputStyle} {...register('industry')}>
          <option value="">Не указана</option>
          {INDUSTRIES.map(ind => (
            <option key={ind.value} value={ind.value}>{ind.label}</option>
          ))}
        </select>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Адрес</label>
        <input
          type="text"
          style={inputStyle}
          {...register('address')}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={formGroupStyle}>
          <label style={labelStyle}>Телефон *</label>
          <input
            type="tel"
            style={errors.phone ? errorInputStyle : inputStyle}
            {...register('phone', { required: 'Телефон обязателен' })}
          />
          {errors.phone && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.phone.message}</span>}
        </div>

        <div style={formGroupStyle}>
          <label style={labelStyle}>Веб-сайт</label>
          <input type="url" placeholder="https://example.com" style={inputStyle} {...register('website')} />
        </div>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>URL Логотипа</label>
        <input type="url" style={inputStyle} {...register('logo_url')} />
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Описание компании</label>
        <textarea rows="4" style={inputStyle} {...register('company_description')} />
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