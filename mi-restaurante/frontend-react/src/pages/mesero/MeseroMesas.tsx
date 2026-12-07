import { useCallback, useEffect, useMemo, useState } from 'react'
import { actualizarMesa, obtenerMesas } from '../../api/mesero'
import type { EstadoMesa, Mesa } from '../../types'

const estados: EstadoMesa[] = ['Libre', 'Reservada', 'Ocupada']

export default function MeseroMesas() {
  const [mesas, setMesas] = useState<Mesa[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mesaReserva, setMesaReserva] = useState<number | null>(null)
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cargar = useCallback(async () => {
    try { setMesas(await obtenerMesas()); setError(null) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las mesas.') }
    finally { setCargando(false) }
  }, [])
  useEffect(() => { void cargar(); const timer = window.setInterval(() => { void cargar() }, 5000); return () => window.clearInterval(timer) }, [cargar])

  const resumen = useMemo(() => ({
    Libre: mesas.filter(mesa => mesa.estado === 'Libre').length,
    Reservada: mesas.filter(mesa => mesa.estado === 'Reservada').length,
    Ocupada: mesas.filter(mesa => mesa.estado === 'Ocupada').length,
  }), [mesas])

  async function guardar(id: number, estado: EstadoMesa, reserva?: { fecha: string; hora: string }) {
    setGuardando(true); setError(null)
    try { await actualizarMesa(id, estado, reserva); setMesaReserva(null); await cargar() }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo actualizar la mesa.') }
    finally { setGuardando(false) }
  }

  function abrirReserva(mesa: Mesa) {
    setMesaReserva(mesa.id); setFecha(mesa.reserva?.fecha ?? ''); setHora(mesa.reserva?.hora ?? '')
  }

  return (
    <main className="mesero-content">
      <div className="mesero-page-heading"><span>SALÓN</span><h1>Mesas y salón</h1><p>Actualiza la disponibilidad y agenda reservas con fecha y hora.</p></div>
      {error && <div className="alert alert-danger" role="alert">{error}<button type="button" className="btn-close float-end" aria-label="Cerrar" onClick={() => setError(null)}/></div>}
      <div className="mesero-table-summary">{estados.map(estado => <div className="summary-card" key={estado}><span className={`mesa-dot dot-${estado.toLowerCase()}`}/><strong>{resumen[estado]}</strong><span>{estado === 'Libre' ? 'Libres' : estado === 'Reservada' ? 'Reservadas' : 'Ocupadas'}</span></div>)}</div>
      <section className="mesero-tables-panel">
        {cargando ? <div className="mesero-state"><span className="spinner-border spinner-border-sm me-2"/>Cargando mesas…</div> : mesas.length === 0 ? <div className="mesero-state">No hay mesas registradas.</div> : <div className="table-responsive"><table className="table mesero-dining-table align-middle mb-0"><thead><tr><th>MESA</th><th>CAPACIDAD</th><th>ESTADO ACTUAL</th><th>ACCIONES</th></tr></thead><tbody>
          {mesas.map(mesa => <tr key={mesa.id}><td><strong><i className="bi bi-table me-3"/>Mesa {String(mesa.id).padStart(2, '0')}</strong></td><td>{mesa.capacidad} personas</td><td><span className="mesa-state-label"><i className={`mesa-dot dot-${mesa.estado.toLowerCase()}`}/><span><strong>{mesa.estado}</strong>{mesa.reserva && <small>{new Date(`${mesa.reserva.fecha}T00:00:00`).toLocaleDateString('es-EC', { day: 'numeric', month: 'long' })} · {mesa.reserva.hora}</small>}</span></span></td><td><div className="mesa-actions">{estados.map(estado => <button type="button" key={estado} className={`btn btn-sm ${mesa.estado === estado ? 'active' : ''}`} disabled={guardando} onClick={() => estado === 'Reservada' ? abrirReserva(mesa) : void guardar(mesa.id, estado)}>{estado}</button>)}</div></td></tr>)}
        </tbody></table></div>}
      </section>
      {mesaReserva !== null && <div className="mesero-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setMesaReserva(null) }}><div className="modal-dialog modal-dialog-centered mesero-modal-dialog"><form className="modal-content rounded-4 border-0 shadow" onSubmit={event => { event.preventDefault(); void guardar(mesaReserva, 'Reservada', { fecha, hora }) }}><div className="modal-header"><div><h5 className="modal-title fs-5 fw-bold mesero-reservation-title">Reservar mesa {String(mesaReserva).padStart(2, '0')}</h5><p className="text-muted small mb-0">Indica la fecha y hora de la reserva.</p></div><button type="button" className="btn-close" aria-label="Cerrar" onClick={() => setMesaReserva(null)}/></div><div className="modal-body"><label htmlFor="reserva-fecha" className="form-label mesero-reservation-label">Fecha</label><input id="reserva-fecha" className="form-control mb-3" type="date" required value={fecha} onChange={event => setFecha(event.target.value)}/><label htmlFor="reserva-hora" className="form-label mesero-reservation-label">Hora</label><input id="reserva-hora" className="form-control" type="time" required value={hora} onChange={event => setHora(event.target.value)}/></div><div className="modal-footer"><button type="button" className="btn btn-outline-secondary" onClick={() => setMesaReserva(null)}>Cancelar</button><button type="submit" className="btn btn-primary mesero-reservation-submit" disabled={guardando || !fecha || !hora}>{guardando ? 'Guardando…' : 'Confirmar reserva'}</button></div></form></div></div>}
    </main>
  )
}
