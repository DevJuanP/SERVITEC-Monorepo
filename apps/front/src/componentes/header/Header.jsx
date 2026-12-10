import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import Notificaciones from './Notificaciones'
import Button from '../../components/ui/Button'
import './header.css'

const MENU_ITEMS = [
  { label: 'Catálogo', to: '/productos' },
  { label: 'Nuestros Servicios', to: '/servicios' },
  { label: 'Nuestros Locales', to: '/locales' },
  { label: 'Delivery', to: '/delivery' },
  { label: 'Modelo de Negocio', to: '/negocio' },
]

const Header = () => {
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const navigate = useNavigate()

  const token = localStorage.getItem('token')
  const nombreUsuario =
    localStorage.getItem('nombreUsuario') ||
    localStorage.getItem('authUserName') ||
    'Usuario'
  const rolUsuario = localStorage.getItem('rolUsuario')
  const adminUrl = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174'

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('nombreUsuario')
    localStorage.removeItem('authUserName')
    localStorage.removeItem('rolUsuario')
    setUserMenuOpen(false)
    navigate('/')
  }

  const toggleUserMenu = () => setUserMenuOpen((prev) => !prev)

  return (
    <header className="header">
      <div className="header__container">
        {/* Logo */}
        <Link to="/" className="header__logo" aria-label="Ir al inicio">
          <span className="header__logo-mark">S</span>
          <span className="header__logo-text">SERVITEC</span>
        </Link>

        {/* Menú principal */}
        <nav className="header__nav">
          <ul className="header__menu">
            {MENU_ITEMS.map((item) => (
              <li key={item.label}>
                <NavLink
                  to={item.to}
                  end={item.label === 'Catálogo'}
                  className={({ isActive }) =>
                    isActive
                      ? 'header__link header__link--active'
                      : 'header__link'
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            {rolUsuario === 'cliente' && (
              <li>
                <NavLink to="/citas" className="header__link">
                  Citas
                </NavLink>
              </li>
            )}
            {rolUsuario === 'cliente' && (
              <li>
                <NavLink to="/pago" className="header__link">
                  Modalidad de Pago
                </NavLink>
              </li>
            )}
            {(rolUsuario === 'admin' || rolUsuario === 'asesor') && (
              <li>
                <a
                  href={adminUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="header__link header__link--admin"
                >
                  Panel Admin
                </a>
              </li>
            )}
          </ul>
        </nav>

        {/* Acciones: sesión y usuario */}
        <div className="header__actions">
          {token && (
            <div className="header__notifications" aria-label="Notificaciones">
              <Notificaciones />
            </div>
          )}

          {!token && (
            <>
              <Button
                as={Link}
                to="/login"
                variant="outline"
                size="sm"
                className="header__btn"
              >
                Iniciar sesión
              </Button>
              <Button
                as={Link}
                to="/register"
                variant="primary"
                size="sm"
                className="header__btn"
              >
                Crear cuenta
              </Button>
            </>
          )}

          {token && (
            <>
              <div
                className="header__user"
                onClick={toggleUserMenu}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleUserMenu()
                  }
                }}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
              >
                <span className="header__user-avatar">
                  {nombreUsuario.charAt(0).toUpperCase()}
                </span>
                <span className="header__user-name">{nombreUsuario}</span>
                <svg
                  className="header__user-arrow"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              <Button
                variant="danger"
                size="sm"
                onClick={handleLogout}
                className="header__btn"
              >
                Cerrar sesión
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Menú desplegable de usuario */}
      {token && userMenuOpen && (
        <div className="header__usermenu header__usermenu--open" role="menu">
          <div className="header__usermenu-item">
            <span className="header__usermenu-label">{nombreUsuario}</span>
            <span className="header__usermenu-role">{rolUsuario || 'cliente'}</span>
          </div>
          <hr className="header__usermenu-divider" />
          <div
            className="header__usermenu-item header__usermenu-item--clickable"
            onClick={handleLogout}
            role="menuitem"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleLogout()
              }
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="21" x2="15" y2="15" />
            </svg>
            Cerrar sesión
          </div>
        </div>
      )}
    </header>
  )
}

export default Header
