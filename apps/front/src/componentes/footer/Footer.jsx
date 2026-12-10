import { Link } from 'react-router-dom'
import './footer.css'

const FOOTER_LINKS = [
  { label: 'Inicio', to: '/' },
  { label: 'Catálogo', to: '/productos' },
  { label: 'Servicios', to: '/servicios' },
  { label: 'Locales', to: '/locales' },
  { label: 'Pago', to: '/pago' },
  { label: 'Delivery', to: '/delivery' },
  { label: 'Modelo de negocio', to: '/negocio' },
  { label: 'Mapa de sitio', to: '/mapsite' },
]

const CONTACT_INFO = {
  email: 'contacto@servitec.com',
  soporte: 'soporte@servitec.com',
  ventas: 'ventas@servitec.com',
  telefono: '+51 987 654 321',
  horario: 'Lunes - Sábado, 9:00 AM - 6:00 PM',
}

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__brand">
          <div className="footer__logo">
            <span className="footer__logo-mark">S</span>
            <span className="footer__logo-text">SERVITEC</span>
          </div>
          <p className="footer__tagline">
            Comercio de hardware y asesoría técnica. Soluciones integrales
            para tu tecnología.
          </p>
        </div>

        <nav className="footer__nav">
          <h3 className="footer__title">Enlaces rápidos</h3>
          <ul className="footer__list">
            {FOOTER_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__contact">
          <h3 className="footer__title">Contáctanos</h3>
          <ul className="footer__list footer__list--contact">
            <li>
              📧 {CONTACT_INFO.email}
            </li>
            <li>
              📧 {CONTACT_INFO.soporte}
            </li>
            <li>
              📧 {CONTACT_INFO.ventas}
            </li>
            <li>
              📞 {CONTACT_INFO.telefono}
            </li>
            <li>
              🕒 {CONTACT_INFO.horario}
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <p className="footer__copyright">
          © {currentYear} SERVITEC — Todos los derechos reservados
        </p>
      </div>
    </footer>
  )
}

export default Footer
