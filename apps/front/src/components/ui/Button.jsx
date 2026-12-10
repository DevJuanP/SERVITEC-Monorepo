import { Link } from 'react-router-dom'
import './Button.css'

/* ============================================================
   Button — admite `as` para renderizar como enlace.
   Uso:
     <Button as={Link} to="/login">Iniciar sesión</Button>
     <Button as="a" href="…">…</Button>
   ============================================================ */

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  onClick,
  className,
  type = 'button',
  as,
  ...resto
}) {
  const clases = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    disabled ? 'btn--disabled' : '',
    loading ? 'btn--loading' : '',
    fullWidth ? 'btn--full' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ')

  const contenido = (
    <>
      {loading && <span className="btn__loader" aria-hidden="true" />}
      {!loading && children}
    </>
  )

  // Enlaces: no llevan `disabled` (es inválido en <a>); se anula la navegación.
  if (as) {
    const Tag = as
    const esEnlace = Tag === 'a' || Tag === Link

    return (
      <Tag
        className={clases}
        onClick={esEnlace && disabled ? (e) => e.preventDefault() : onClick}
        aria-disabled={disabled || undefined}
        aria-busy={loading || undefined}
        {...resto}
      >
        {contenido}
      </Tag>
    )
  }

  return (
    <button
      type={type}
      className={clases}
      disabled={disabled || loading}
      onClick={onClick}
      aria-busy={loading}
      {...resto}
    >
      {contenido}
    </button>
  )
}
