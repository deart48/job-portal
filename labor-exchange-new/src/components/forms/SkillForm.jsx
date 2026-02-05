import { useForm } from 'react-hook-form'
import { useEffect } from 'react'

const CATEGORIES = [
  { value: 'it', label: 'IT и программирование' },
  { value: 'engineering', label: 'Инженерия' },
  { value: 'medicine', label: 'Медицина' },
  { value: 'education', label: 'Образование' },
  { value: 'finance', label: 'Финансы' },
  { value: 'marketing', label: 'Маркетинг' },
  { value: 'sales', label: 'Продажи' },
  { value: 'hr', label: 'HR' },
  { value: 'design', label: 'Дизайн' },
  { value: 'other', label: 'Другое' }
]

export const SkillForm = ({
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
      skill_name: '',
      category: ''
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
        <label style={labelStyle}>Название навыка *</label>
        <input
          type="text"
          style={errors.skill_name ? errorInputStyle : inputStyle}
          {...register('skill_name', { required: 'Название обязательно' })}
        />
        {errors.skill_name && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.skill_name.message}</span>}
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Категория *</label>
        <select
          style={errors.category ? errorInputStyle : inputStyle}
          {...register('category', { required: 'Выберите категорию' })}
        >
          <option value="">Выберите...</option>
          {CATEGORIES.map(cat => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
        {errors.category && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.category.message}</span>}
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