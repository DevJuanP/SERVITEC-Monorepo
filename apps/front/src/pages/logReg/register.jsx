import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../servicios/api'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import './loginRegister.css'

export default function Register() {
  const navigate = useNavigate()
  const [usuario, setUsuario] = useState({
    nombre: '',
    correo: '',
    password: '',
    confirmar: '',
  })
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setUsuario({ ...usuario, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  const handleRegisterClick = async (e) => {
    e.preventDefault()
    setError('')

    if (usuario.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (usuario.password !== usuario.confirmar) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setCargando(true)
    try {
      const { data } = await api.post('/api/auth/register', {
        nombre: usuario.nombre.trim(),
        correo: usuario.correo.trim(),
        password: usuario.password,
      })

      if (data?.mensaje) {
        setUsuario({ nombre: '', correo: '', password: '', confirmar: '' })
        navigate('/login', { state: { registrado: true } })
        return
      }
      setError(data?.error || 'No se pudo registrar el usuario.')
    } catch (err) {
      const status = err.response?.status
      if (status === 409) {
        setError('Ese correo ya está registrado. Inicia sesión.')
      } else if (status === 400) {
        setError(
          err.response?.data?.error ||
            'Revisa los datos: correo válido y contraseña de 6 caracteres como mínimo.',
        )
      } else {
        setError(
          err.response?.data?.error ||
            'No se pudo crear la cuenta. Revisa tu conexión e inténtalo otra vez.',
        )
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <Card className="auth-card">
          <div className="auth-header">
            <h2 className="auth-title">Crear cuenta</h2>
            <p className="auth-subtitle">Regístrate para agendar y gestionar tus citas</p>
          </div>

          <form className="auth-form" onSubmit={handleRegisterClick}>
            <Input
              label="Nombre completo"
              type="text"
              name="nombre"
              placeholder="Juan Pérez"
              value={usuario.nombre}
              onChange={handleChange}
              required
            />
            <Input
              label="Correo electrónico"
              type="email"
              name="correo"
              placeholder="correo@ejemplo.com"
              value={usuario.correo}
              onChange={handleChange}
              required
            />
            <Input
              label="Contraseña"
              type="password"
              name="password"
              placeholder="Mínimo 6 caracteres"
              value={usuario.password}
              onChange={handleChange}
              required
            />
            <Input
              label="Repetir contraseña"
              type="password"
              name="confirmar"
              placeholder="••••••••"
              value={usuario.confirmar}
              onChange={handleChange}
              required
            />

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <Button
              variant="primary"
              size="lg"
              type="submit"
              disabled={cargando}
              className="auth-btn"
              fullWidth
            >
              {cargando ? 'Creando cuenta…' : 'Crear cuenta'}
            </Button>
          </form>

          <div className="auth-footer">
            <p className="auth-texto">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="auth-link">
                Iniciar sesión
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
