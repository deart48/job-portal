import { useForm } from 'react-hook-form'
import { useEffect } from 'react'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Ожидает' },
  { value: 'reviewed', label: 'Просмотрено' },
  { value: 'accepted', label: 'Принято' },
  { value: 'rejected', label: 'Отклонено' },
  { value: 'withdrawn', label: 'Отозвано' }
]

export const ResponseForm = ({ initialData, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    reset
  } = useForm({
    defaultValues: initialData || {
      status: 'pending',
      message_to_employer: ''
    }
  })

  useEffect(() => {
    if (initialData) reset(initialData)
  }, [initialData, reset])

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #dee2e6', borderRadius: '8px', fontSize: '14px' }
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: 500, fontSize: '14px' }
  const formGroupStyle = { marginBottom: '20px' }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div style={formGroupStyle}>
        <label style={labelStyle}>Статус</label>
        <select style={inputStyle} {...register('status')}>
          {STATUS_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>Сообщение работодателю</label>
        <textarea
          rows="4"
          style={inputStyle}
          {...register('message_to_employer')}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
        <button type="button" onClick={onCancel} style={{ padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Отмена
        </button>
        <button type="submit" style={{ padding: '10px 20px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Сохранить
        </button>
      </div>
    </form>
  )
}