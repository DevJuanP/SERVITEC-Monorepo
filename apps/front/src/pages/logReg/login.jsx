import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../servicios/api'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import './loginRegister.css'

export default function Login() {
  const navigate = useNavigate()
  const [datos, setDatos] = useState({ correo: '', password: '' })
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setDatos({ ...datos, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  const handleLoginClick = async (e) => {
    e.preventDefault()
    setCargando(true)
    setError('')

    try {
      const { data } = await api.post('/api/auth/login', {
        correo: datos.correo.trim(),
        password: datos.password,
      })

      if (!data?.token) {
        setError(data?.mensaje || 'No se pudo iniciar sesión')
        return
      }

      localStorage.setItem('token', data.token)
      if (data.usuario?.nombre) {
        localStorage.setItem('nombreUsuario', data.usuario.nombre)
      }
      if (data.usuario?.rol) {
        localStorage.setItem('rolUsuario', data.usuario.rol)
      }

      setDatos({ correo: '', password: '' })
      navigate('/')
      window.location.reload()
    } catch (err) {
      const status = err.response?.status
      if (status === 401) {
        setError('Correo o contraseña incorrectos.')
      } else if (status === 403) {
        setError('Tu cuenta está inactiva. Contacta al administrador.')
      } else {
        setError(
          err.response?.data?.error ||
            'No se pudo iniciar sesión. Revisa tu conexión e inténtalo otra vez.',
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
            <h2 className="auth-title">Iniciar sesión</h2>
            <p className="auth-subtitle">Accede a tu cuenta de SERVITEC</p>
          </div>

          <form className="auth-form" onSubmit={handleLoginClick}>
            <Input
              label="Correo electrónico"
              type="email"
              name="correo"
              placeholder="correo@ejemplo.com"
              value={datos.correo}
              onChange={handleChange}
              required
            />
            <Input
              label="Contraseña"
              type="password"
              name="password"
              placeholder="••••••••"
              value={datos.password}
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
              disabled={cargando || !datos.correo || !datos.password}
              className="auth-btn"
              fullWidth
            >
              {cargando ? 'Ingresando…' : 'Ingresar'}
            </Button>
          </form>

          <div className="auth-footer">
            <p className="auth-texto">
              ¿No tienes cuenta?{' '}
              <Link to="/register" className="auth-link">
                Crear cuenta
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
