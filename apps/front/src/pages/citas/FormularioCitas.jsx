import React, { useState, useEffect, useCallback } from 'react'
import api from '../../servicios/api'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import CalendarioSemanal from './components/CalendarioSemanal'
import FranjaPicker from './components/FranjaPicker'
import MisCitas from './components/MisCitas'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import HeroPagina from '../../components/layout/HeroPagina'
import './citas.css'

const FormularioCitas = () => {
  const [cargandoInicial, setCargandoInicial] = useState(true)
  const [enviando, setEnviando] = useState(false)

  const [userData, setUserData] = useState(null)
  const [asesores, setAsesores] = useState([])
  const [tiposCitas, setTiposCitas] = useState([])

  const [cita, setCita] = useState({
    asesorId: '',
    tipoCitaId: '',
    fecha: '',
    franja: '',
    descripcion: '',
  })

  const [contacto, setContacto] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    telefono: '',
  })

  // Cargar datos iniciales
  const cargarDatosIniciales = useCallback(async () => {
    try {
      await Promise.all([obtenerMiInfo(), obtenerAsesores(), obtenerTiposCitas()])
    } catch (error) {
      console.error('Error al cargar datos iniciales:', error)
      toast.error('No se pudo cargar la información inicial')
    } finally {
      setCargandoInicial(false)
    }
  }, [])

  useEffect(() => {
    cargarDatosIniciales()
  }, [cargarDatosIniciales])

  useEffect(() => {
    if (userData) {
      setContacto({
        nombre: userData.nombre?.split(' ')[0] || '',
        apellido: userData.nombre?.split(' ').slice(1).join(' ') || '',
        correo: userData.correo || '',
        telefono: '',
      })
    }
  }, [userData])

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name.startsWith('contacto.')) {
      setContacto((prev) => ({ ...prev, [name.split('.')[1]]: value }))
    } else {
      setCita((prev) => ({ ...prev, [name]: value }))
    }
  }

  const obtenerMiInfo = async () => {
    const result = await api.get('/api/user/myInfo')
    setUserData(result.data.usuario)
    return result.data.usuario
  }

  const obtenerAsesores = async () => {
    const result = await api.get('/api/user/asesores')
    setAsesores(result.data.asesores || [])
    return result.data.asesores || []
  }

  const obtenerTiposCitas = async () => {
    const result = await api.get('/api/cita/tipoCita')
    setTiposCitas(result.data.tiposCitas || [])
    return result.data.tiposCitas || []
  }

  const convertirALimaUTC = (fecha, hora) => {
    return new Date(`${fecha}T${hora}:00-05:00`).toISOString()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!cita.asesorId || !cita.tipoCitaId || !cita.fecha || !cita.franja) {
      toast.error('Complete todos los campos obligatorios')
      return
    }
    if (!userData) {
      toast.error('Debe iniciar sesión para agendar una cita')
      return
    }

    setEnviando(true)
    try {
      const fechaCitaISO = convertirALimaUTC(cita.fecha, cita.franja)

      const payload = {
        asesorId: Number(cita.asesorId),
        tipoCitaId: Number(cita.tipoCitaId),
        fechaCita: fechaCitaISO,
        descripcion: cita.descripcion || '',
        contacto: {
          nombre: contacto.nombre,
          apellido: contacto.apellido,
          correo: contacto.correo,
          telefono: contacto.telefono,
        },
      }

      const result = await api.post('/api/cita/agregarCita', payload)
      toast.success(result.mensaje || 'Cita registrada con éxito')

      setCita((prev) => ({ ...prev, fecha: '', franja: '', descripcion: '' }))
      await obtenerMiInfo()
    } catch (error) {
      console.error('Error al agregar la cita:', error)
      const status = error.response?.status
      const msg = error.response?.data?.error

      if (status === 400) {
        toast.error('Elige una franja válida')
      } else if (status === 409) {
        toast.error('Ese horario ya está ocupado')
      } else {
        toast.error(msg || 'No se pudo registrar la cita')
      }
    } finally {
      setEnviando(false)
    }
  }

  const formatearFechaLima = (fechaUTC) => {
    if (!fechaUTC) return ''
    const d = new Date(fechaUTC)
    return d.toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'America/Lima',
    })
  }

  const formularioCompleto =
    userData &&
    cita.asesorId &&
    cita.tipoCitaId &&
    cita.fecha &&
    cita.franja

  const hoyLima = new Date()
    .toLocaleString('en-CA', { timeZone: 'America/Lima' })
    .slice(0, 10)

  if (cargandoInicial) {
    return (
      <div className="citas-page">
        <HeroPagina
          compacto
          migas={[{ label: 'Inicio', to: '/' }, { label: 'Agendar cita' }]}
          eyebrow="SERVITEC · Atención personalizada"
          titulo="Agendar"
          acento="cita"
          subtitulo="Cargando disponibilidad y asesores…"
          posicion="center 36%"
        />
        <div className="citas-contenido">
          <div className="citas-loading">
            <div className="citas-skeleton citas-skeleton--form" />
            <div className="citas-skeleton citas-skeleton--calendar" />
            <div className="citas-skeleton citas-skeleton--picker" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="citas-page">
      <HeroPagina
        compacto
        migas={[{ label: 'Inicio', to: '/' }, { label: 'Agendar cita' }]}
        eyebrow="SERVITEC · Atención personalizada"
        titulo="Agendar"
        acento="cita"
        subtitulo="Elige asesor, tipo de cita, fecha y horario. Te confirmamos la disponibilidad antes de cerrar la reserva."
        posicion="center 36%"
      />

      <div className="citas-contenido">
      <div className="citas-grid">
        {/* Formulario */}
        <div className="citas-form-col">
          <Card className="citas-card">
            <div className="citas-card-body">
              <form onSubmit={handleSubmit} className="citas-form">
                <div className="form-section">
                  <h3 className="form-section-title">Datos del cliente</h3>
                  <div className="form-row">
                    <Input
                      label="Nombre"
                      name="contacto.nombre"
                      placeholder="Nombre"
                      value={contacto.nombre}
                      onChange={handleChange}
                      required
                    />
                    <Input
                      label="Apellido"
                      name="contacto.apellido"
                      placeholder="Apellido"
                      value={contacto.apellido}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <Input
                    label="Correo electrónico"
                    type="email"
                    name="contacto.correo"
                    placeholder="correo@ejemplo.com"
                    value={contacto.correo}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Teléfono"
                    type="tel"
                    name="contacto.telefono"
                    placeholder="Teléfono"
                    value={contacto.telefono}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-section">
                  <h3 className="form-section-title">Detalles de la cita</h3>
                  <Input
                    label="Asesor"
                    as="select"
                    name="asesorId"
                    value={cita.asesorId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccione asesor</option>
                    {asesores.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.nombre}
                      </option>
                    ))}
                  </Input>
                  <Input
                    label="Tipo de cita"
                    as="select"
                    name="tipoCitaId"
                    value={cita.tipoCitaId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccione tipo de cita</option>
                    {tiposCitas.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.type}
                      </option>
                    ))}
                  </Input>

                  <CalendarioSemanal
                    asesorId={cita.asesorId ? Number(cita.asesorId) : null}
                    onFechaSeleccionada={(fecha) =>
                      setCita((prev) => ({ ...prev, fecha, franja: '' }))
                    }
                    fechaSeleccionada={cita.fecha}
                    minDate={hoyLima}
                  />

                  <FranjaPicker
                    asesorId={cita.asesorId ? Number(cita.asesorId) : null}
                    fecha={cita.fecha}
                    onFranjaSeleccionada={(franja) =>
                      setCita((prev) => ({ ...prev, franja }))}
                    franjaSeleccionada={cita.franja}
                    deshabilitado={!cita.asesorId || !cita.fecha}
                  />

                  <Input
                    label="Descripción (opcional)"
                    as="textarea"
                    name="descripcion"
                    placeholder="Descripción de la cita"
                    value={cita.descripcion}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={!formularioCompleto || enviando}
                  className="citas-btn-confirmar"
                  fullWidth
                >
                  {enviando ? 'Registrando...' : 'Confirmar cita'}
                </Button>
              </form>
            </div>
          </Card>
        </div>

        {/* Mis citas */}
        <div className="citas-mis-col">
          <MisCitas
            citas={userData?.citas}
            onCancelar={async () => {}}
            onRefrescar={obtenerMiInfo}
          />
        </div>
      </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
      />
    </div>
  )
}

export default FormularioCitas
