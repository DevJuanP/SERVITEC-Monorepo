import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "./AdminLayout.css";

/* Iconos en línea (sin dependencias externas) */
const Icon = ({ name }) => {
  const paths = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </>
    ),
    catalogo: (
      <>
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.3 7 12 12 20.7 7" />
        <line x1="12" y1="22" x2="12" y2="12" />
      </>
    ),
    usuarios: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    citas: (
      <>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </>
    ),
    buscar: (
      <>
        <circle cx="11" cy="11" r="7" />
        <line x1="20" y1="20" x2="16.65" y2="16.65" />
      </>
    ),
    campana: (
      <>
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </>
    ),
    ayuda: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </>
    ),
    salir: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </>
    ),
    menu: (
      <>
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="18" x2="21" y2="18" />
      </>
    ),
    cohete: (
      <>
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      </>
    ),
  };

  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

const NAV = [
  { to: "/", label: "Dashboard", rol: ["admin", "asesor"], icono: "dashboard" },
  { to: "/catalogo", label: "Catálogo", rol: ["admin"], icono: "catalogo" },
  { to: "/usuarios", label: "Usuarios", rol: ["admin"], icono: "usuarios" },
  { to: "/citas", label: "Citas", rol: ["admin", "asesor"], icono: "citas" },
];

const AdminLayout = () => {
  const { usuario, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarAbierto, setSidebarAbierto] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const enlaces = NAV.filter((item) =>
    item.rol.includes(isAdmin ? "admin" : "asesor"),
  );

  const iniciales = (nombre) => {
    if (!nombre) return "?";
    const p = nombre.trim().split(/\s+/);
    return p.length === 1
      ? p[0].charAt(0).toUpperCase()
      : (p[0].charAt(0) + p[p.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="layout">
      {sidebarAbierto && (
        <button
          type="button"
          className="layout__overlay"
          onClick={() => setSidebarAbierto(false)}
          aria-label="Cerrar menú"
        />
      )}

      <aside className={`sidebar ${sidebarAbierto ? "sidebar--abierto" : ""}`}>
        <div className="sidebar__marca">
          <span className="sidebar__logo">S</span>
          <span className="sidebar__nombre">SERVITEC</span>
        </div>

        <nav className="sidebar__nav" aria-label="Navegación principal">
          <span className="sidebar__grupo">General</span>
          {enlaces.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setSidebarAbierto(false)}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? "sidebar__link--activo" : ""}`
              }
            >
              <Icon name={item.icono} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__tarjeta">
          <span className="sidebar__tarjeta-icono">
            <Icon name="cohete" />
          </span>
          <strong>Gestión del panel</strong>
          <p>Administra catálogo, usuarios y la agenda de citas.</p>
          <span className="sidebar__tarjeta-meta">
            {isAdmin ? "Perfil administrador" : "Perfil asesor"}
          </span>
        </div>

        <div className="sidebar__pie">
          <div className="sidebar__usuario">
            <span className="sidebar__avatar">{iniciales(usuario?.nombre)}</span>
            <div className="sidebar__usuario-datos">
              <span className="sidebar__usuario-nombre">{usuario?.nombre}</span>
              <span className="sidebar__usuario-rol">{usuario?.rol}</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar__salir"
            onClick={handleLogout}
            title="Cerrar sesión"
          >
            <Icon name="salir" />
          </button>
        </div>
      </aside>

      <div className="layout__principal">
        <header className="topbar">
          <button
            type="button"
            className="topbar__menu"
            onClick={() => setSidebarAbierto((v) => !v)}
            aria-label="Abrir menú"
          >
            <Icon name="menu" />
          </button>

          <label className="topbar__buscador">
            <Icon name="buscar" />
            <input
              type="search"
              placeholder="Buscar en el panel…"
              aria-label="Buscar en el panel"
            />
            <kbd>⌘K</kbd>
          </label>

          <div className="topbar__acciones">
            <button type="button" className="topbar__icono" aria-label="Notificaciones">
              <Icon name="campana" />
              <span className="topbar__punto" />
            </button>
            <button type="button" className="topbar__icono" aria-label="Ayuda">
              <Icon name="ayuda" />
            </button>
            <span className="topbar__separador" />
            <div className="topbar__perfil">
              <span className="topbar__avatar">{iniciales(usuario?.nombre)}</span>
              <div className="topbar__perfil-texto">
                <span className="topbar__perfil-nombre">{usuario?.nombre}</span>
                <span className="topbar__perfil-rol">
                  {isAdmin ? "Administrador" : "Asesor"}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="layout__contenido">
          <div className="layout__capa" aria-hidden="true" />
          <div className="layout__cuerpo">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
