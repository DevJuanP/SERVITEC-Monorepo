import React, { useState, useEffect, useCallback } from "react";
import { usuariosService } from "../../servicios/usuarios";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import { toast } from "react-toastify";
import "./Usuarios.css";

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
    >
      {paths[name] && <>{paths[name]}</>}
    </svg>
  );
};

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalAsesorAbierto, setModalAsesorAbierto] = useState(false);
  const [asesorForm, setAsesorForm] = useState({ nombre: "", correo: "", password: "" });
  const [creandoAsesor, setCreandoAsesor] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState(null);

  const cargarUsuarios = useCallback(async () => {
    setCargando(true);
    try {
      const data = await usuariosService.listar();
      setUsuarios(data || []);
    } catch (err) {
      console.error("Error cargando usuarios:", err);
      toast.error("No se pudo cargar la lista de usuarios");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const handleCrearAsesor = async (e) => {
    e.preventDefault();
    if (!asesorForm.nombre.trim() || !asesorForm.correo.trim() || !asesorForm.password) {
      toast.error("Complete todos los campos");
      return;
    }
    if (asesorForm.password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    setCreandoAsesor(true);
    try {
      await usuariosService.crearAsesor({
        nombre: asesorForm.nombre.trim(),
        correo: asesorForm.correo.trim(),
        password: asesorForm.password,
      });
      toast.success("Asesor registrado con éxito");
      setAsesorForm({ nombre: "", correo: "", password: "" });
      setModalAsesorAbierto(false);
      cargarUsuarios();
    } catch (err) {
      console.error("Error creando asesor:", err);
      const msg = err.response?.data?.error || "No se pudo crear el asesor";
      toast.error(msg);
    } finally {
      setCreandoAsesor(false);
    }
  };

  const handleEliminar = (usuario) => {
    if (usuario.rol === "admin") {
      toast.error("No se puede eliminar un administrador");
      return;
    }
    setConfirmarEliminar(usuario);
  };

  const confirmarEliminacion = async () => {
    // Nota: No hay endpoint DELETE /api/user/{id} en el contrato actual
    // Solo mostramos mensaje informativo
    toast.info("La eliminación de usuarios no está implementada en esta versión (solo alta de asesores)");
    setConfirmarEliminar(null);
  };

  const getRolBadge = (rol) => {
    const config = {
      admin: { label: "Administrador", class: "rol-admin" },
      asesor: { label: "Asesor", class: "rol-asesor" },
      cliente: { label: "Cliente", class: "rol-cliente" },
    };
    const { label, class: badgeClass } = config[rol] || { label: rol, class: "" };
    return <span className={`rol-badge ${badgeClass}`}>{label}</span>;
  };

  const getActivoBadge = (activo) => (
    <span className={`activo-badge ${activo ? "activo" : "inactivo"}`}>
      {activo ? "Activo" : "Inactivo"}
    </span>
  );

  const formatearFecha = (fecha) => {
    if (!fecha) return "";
    const d = new Date(fecha);
    return d.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

  const columnas = [
    { key: "nombre", header: "Nombre", width: "200px" },
    { key: "correo", header: "Correo Electrónico", width: "250px" },
    { key: "rol", header: "Rol", width: "120px", render: (u) => getRolBadge(u.rol) },
    { key: "activo", header: "Estado", width: "100px", render: (u) => getActivoBadge(u.activo) },
    { key: "fechaRegistro", header: "Registro", width: "130px" },
    { key: "actions", header: "Acciones", width: "120px" },
  ];

  const renderAcciones = (usuario) => (
    <div className="acciones-cell">
      {usuario.rol !== "admin" && (
        <button
          type="button"
          className="btn-icon btn-editar"
          title="Ver detalles"
          aria-label={`Ver detalles de ${usuario.nombre}`}
        >
          <Icon name="usuarios" />
        </button>
      )}
      {usuario.rol !== "admin" && (
        <button
          type="button"
          className="btn-icon btn-eliminar"
          onClick={() => handleEliminar(usuario)}
          title="Eliminar"
          aria-label={`Eliminar ${usuario.nombre}`}
        >
          <Icon name="salir" />
        </button>
      )}
    </div>
  );

  if (cargando) {
    return (
      <div className="usuarios-loading">
        <div className="skeleton-table">
          <div className="skeleton-header" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton-row">
              <div className="skeleton-cell" />
              <div className="skeleton-cell" />
              <div className="skeleton-cell" />
              <div className="skeleton-cell" />
              <div className="skeleton-cell" />
              <div className="skeleton-cell" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="usuarios">
      {/* Header superior */}
      <div className="usuarios-header">
        <h2>Usuarios del Sistema</h2>
        <button
          type="button"
          className="btn-nuevo"
          onClick={() => setModalAsesorAbierto(true)}
        >
          + Nuevo Asesor
        </button>
      </div>

      <DataTable
        data={usuarios}
        columns={columnas}
        renderRowActions={renderAcciones}
        emptyMessage="No hay usuarios registrados"
        loading={cargando}
      />

      {/* Modal Asesor */}
      <Modal
        isOpen={modalAsesorAbierto}
        onClose={() => setModalAsesorAbierto(false)}
        title="Nuevo Asesor"
        size="md"
      >
        <form onSubmit={handleCrearAsesor} className="asesor-form" noValidate>
          <div className="form-group">
            <label htmlFor="asesor-nombre">Nombre *</label>
            <input
              type="text"
              id="asesor-nombre"
              value={asesorForm.nombre}
              onChange={(e) =>
                setAsesorForm((prev) => ({ ...prev, nombre: e.target.value }))
              }
              placeholder="Ej: Ana Gómez"
              required
              disabled={creandoAsesor}
            />
          </div>
          <div className="form-group">
            <label htmlFor="asesor-correo">Correo *</label>
            <input
              type="email"
              id="asesor-correo"
              value={asesorForm.correo}
              onChange={(e) =>
                setAsesorForm((prev) => ({ ...prev, correo: e.target.value }))
              }
              placeholder="ana@servitec.pe"
              required
              disabled={creandoAsesor}
            />
          </div>
          <div className="form-group">
            <label htmlFor="asesor-password">Contraseña *</label>
            <input
              type="password"
              id="asesor-password"
              value={asesorForm.password}
              onChange={(e) =>
                setAsesorForm((prev) => ({ ...prev, password: e.target.value }))
              }
              placeholder="Mínimo 6 caracteres"
              minLength={6}
              required
              disabled={creandoAsesor}
            />
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalAsesorAbierto(false)}
              disabled={creandoAsesor}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={creandoAsesor}
            >
              {creandoAsesor ? "Creando..." : "Crear Asesor"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmarEliminar}
        onClose={() => setConfirmarEliminar(null)}
        onConfirm={confirmarEliminacion}
        title="Eliminar Usuario"
        message={`¿Eliminar a ${confirmarEliminar?.nombre} (${confirmarEliminar?.correo})?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
        loading={creandoAsesor}
      />
    </div>
  );
};

export default Usuarios;