import './Input.css'

export default function Input({
  id,
  name,
  type = 'text',
  placeholder = '',
  value = '',
  onChange,
  required = false,
  disabled = false,
  error = false,
  success = false,
  label,
  className,
  as,
  children,
  rows,
}) {
  const isSelect = as === 'select'
  const isTextarea = as === 'textarea'
  const Tag = isSelect ? 'select' : isTextarea ? 'textarea' : 'input'

  const commonProps = {
    id: id || name,
    name,
    placeholder,
    value,
    onChange,
    required,
    disabled,
    className: `input__field ${error ? 'input__field--error' : ''} ${success ? 'input__field--success' : ''}`,
    'aria-invalid': error,
  }

  return (
    <div className={`input-group ${error ? 'input-group--error' : ''} ${success ? 'input-group--success' : ''} ${className || ''}`}>
      {label && (
        <label className="input__label" htmlFor={id || name}>
          {label}{required && <span className="input__required" aria-hidden="true"> *</span>}
        </label>
      )}
      {isSelect ? (
        <Tag {...commonProps}>
          {children}
        </Tag>
      ) : isTextarea ? (
        <Tag {...commonProps} rows={rows}>
          {value}
        </Tag>
      ) : (
        <Tag {...commonProps} type={type} />
      )}
      {error && (
        <span className="input__error" role="alert">
          Campo inválido o requerido
        </span>
      )}
    </div>
  )
}
