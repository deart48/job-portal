import { useForm } from 'react-hook-form'
import { useEffect } from 'react'

const POSITION_TYPES = [
  { value: 'full-time', label: 'Полная занятость' },
  { value: 'part-time', label: 'Частичная занятость' }
]

const STATUS_TYPES = [
  { value: 'open', label: 'Открыта' },
  { value: 'closed', label: 'Закрыта' },
  { value: 'draft', label: 'Черновик' },
  { value: 'archived', label: 'Архив' }
]

export const VacancyForm = ({
  initialData = null,
  employers = [],
  skills = [],
  onSubmit,
  onCancel,
  loading
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue
  } = useForm({
    defaultValues: initialData ? {
      ...initialData,
      skills: initialData.skills ? initialData.skills.map(s => s.skill_id) : []
    } : {
      employer_id: '',
      title: '',
      description: '',
      requirements: '',
      salary_min: '',
      salary_max: '',
      position_type: 'full-time',
      location: '',
      work_schedule: '',
      status: 'open',
      skills: []
    }
  })

  useEffect(() => {
    if (initialData) {
      reset({
        ...initialData,
        // Convert numbers to strings for select value matching
        skills: initialData.skills ? initialData.skills.map(s => String(s.skill_id)) : []
      })
    }
  }, [initialData, reset])

  const handleFormSubmit = (data) => {
    onSubmit({
      ...data,
      salary_min: Number(data.salary_min) || null,
      salary_max: Number(data.salary_max) || null,
      employer_id: Number(data.employer_id),
      // Ensure skills are sent
      skills: data.skills || []
    })
  }

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #dee2e6', borderRadius: '8px', fontSize: '14px' }

  const errorInputStyle = {
    ...inputStyle,
    borderColor: '#dc3545'
  }

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontWeight: 500,
    fontSize: '14px'
  }

  const formGroupStyle = {
    marginBottom: '20px'
  }

  const rowStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px'
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <div style={formGroupStyle}>
        <label style={labelStyle}>Название вакансии *</label>
        <input
          type="text"
          style={errors.title ? errorInputStyle : inputStyle}
          {...register('title', {
            required: 'Название обязательно',
            minLength: { value: 3, message: 'Минимум 3 символа' }
          })}
        />
        {errors.title && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.title.message}</span>}
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Работодатель *</label>
        <select
          style={errors.employer_id ? errorInputStyle : inputStyle}
          {...register('employer_id', { required: 'Выберите работодателя' })}
        >
          <option value="">Выберите...</option>
          {employers.map(emp => (
            <option key={emp.employer_id} value={emp.employer_id}>{emp.company_name}</option>
          ))}
        </select>
        {errors.employer_id && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.employer_id.message}</span>}
      </div>

      <div style={rowStyle}>
        <div style={formGroupStyle}>
          <label style={labelStyle}>Зарплата от</label>
          <input
            type="number"
            min="0"
            style={inputStyle}
            {...register('salary_min', { min: { value: 0, message: 'Минимум 0' } })}
          />
        </div>

        <div style={formGroupStyle}>
          <label style={labelStyle}>Зарплата до</label>
          <input
            type="number"
            min="0"
            style={inputStyle}
            {...register('salary_max')}
          />
        </div>
      </div>

      <div style={rowStyle}>
        <div style={formGroupStyle}>
          <label style={labelStyle}>Тип занятости</label>
          <select style={inputStyle} {...register('position_type')}>
            {POSITION_TYPES.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>

        <div style={formGroupStyle}>
          <label style={labelStyle}>Статус</label>
          <select style={inputStyle} {...register('status')}>
            {STATUS_TYPES.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={rowStyle}>
        <div style={formGroupStyle}>
          <label style={labelStyle}>Город</label>
          <input type="text" style={inputStyle} {...register('location')} />
        </div>

        <div style={formGroupStyle}>
          <label style={labelStyle}>График работы</label>
          <input type="text" style={inputStyle} {...register('work_schedule')} />
        </div>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Навыки</label>
        <select
          multiple
          {...register('skills')}
          style={{ ...inputStyle, height: '120px' }}
        >
          {skills.map(skill => (
            <option key={skill.skill_id} value={skill.skill_id}>
              {skill.skill_name}
            </option>
          ))}
        </select>
        <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
          Удерживайте Ctrl (или Cmd) для выбора нескольких вариантов
        </div>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Описание *</label>
        <textarea
          rows="4"
          style={errors.description ? errorInputStyle : inputStyle}
          {...register('description', {
            required: 'Описание обязательно',
            minLength: { value: 20, message: 'Минимум 20 символов' }
          })}
        />
        {errors.description && <span style={{ color: '#dc3545', fontSize: '12px' }}>{errors.description.message}</span>}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
          Отмена
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Сохранение...' : (initialData ? 'Сохранить' : 'Создать')}
        </button>
      </div>
    </form>
  )
}