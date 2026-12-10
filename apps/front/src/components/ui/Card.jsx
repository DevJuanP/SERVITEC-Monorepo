import './Card.css'

export default function Card({
  children,
  className,
  hoverable = false,
}) {
  return (
    <div
      className={`card ${hoverable ? 'card--hover' : ''} ${className || ''}`}
    >
      {children}
    </div>
  )
}

export function CardImage({ src, alt, className }) {
  return (
    <div className={`card__image ${className || ''}`}>
      <img src={src} alt={alt} loading="lazy" />
    </div>
  )
}

export function CardContent({ children, className }) {
  return <div className={`card__content ${className || ''}`}>{children}</div>
}

export function CardTitle({ children, className }) {
  return (
    <h3 className={`card__title ${className || ''}`}>{children}</h3>
  )
}

export function CardDescription({ children, className }) {
  return (
    <p className={`card__description ${className || ''}`}>{children}</p>
  )
}

export function CardFooter({ children, className }) {
  return (
    <div className={`card__footer ${className || ''}`}>{children}</div>
  )
}
