import React, { useState } from 'react'
import { toast } from 'react-toastify'
import api from '../../../servicios/api'
import Button from '../../../components/ui/Button'
import Badge from '../../../components/ui/Badge'
import './MisCitas.css'

const MisCitas = ({ citas, onCancelar, onRefrescar }) => {
  const [cancelando, setCancelando] = useState(null)

  const handleCancelar = async (citaId) => {
    setCancelando(citaId)
    try {
      await api.post('/api/cita/cancelarCita', { citaId })
      toast.success('Cita cancelada con éxito')
      onRefrescar()
    } catch (err) {
      console.error('Error cancelando cita:', err)
      const msg = err.response?.data?.error || 'No se pudo cancelar la cita'
      toast.error(msg)
    } finally {
      setCancelando(null)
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

  const estadoVariant = (estado) => {
    switch (estado) {
      case 'Pendiente': return 'warning'
      case 'Aprobada': return 'info'
      case 'Realizada': return 'success'
      case 'Cancelada': return 'danger'
      default: return 'default'
    }
  }

  const puedeCancelar = (estado) => {
    return estado === 'Pendiente' || estado === 'Aprobada'
  }

  if (!citas || !citas.length) {
    return (
      <div className="mis-citas-vacio">
        <span className="mis-citas-vacio-icon">📋</span>
        <p className="mis-citas-vacio-text">No tienes citas registradas</p>
      </div>
    )
  }

  return (
    <div className="mis-citas">
      <div className="mis-citas-header">
        <h3 className="mis-citas-title">Mis citas ({citas.length})</h3>
      </div>
      <div className="mis-citas-table">
        <table className="mis-citas-tabla">
          <thead>
            <tr>
              <th>Asesor</th>
              <th>Tipo de cita</th>
              <th>Fecha de atención</th>
              <th>Estado</th>
              <th>Descripción</th>
              <th className="mis-citas-th-actions">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {citas.map((c) => (
              <tr key={c._id} className="mis-citas-row">
                <td className="mis-citas-td">
                  {c.asesor?.nombre || '—'}
                </td>
                <td className="mis-citas-td">
                  {c.tipoCita?.type || '—'}
                </td>
                <td className="mis-citas-td">
                  {formatearFechaLima(c.fechaCita)}
                </td>
                <td className="mis-citas-td">
                  <Badge variant={estadoVariant(c.estado)}>
                    {c.estado}
                  </Badge>
                </td>
                <td className="mis-citas-td mis-citas-td-desc">
                  {c.descripcion || '—'}
                </td>
                <td className="mis-citas-td-actions">
                  {puedeCancelar(c.estado) && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleCancelar(c._id)}
                      disabled={cancelando === c._id}
                      className="mis-citas-btn-cancelar"
                    >
                      {cancelando === c._id ? 'Cancelando...' : 'Cancelar'}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default MisCitas
