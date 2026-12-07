import { useCallback, useEffect, useMemo, useState } from 'react'
import { avanzarPedido, obtenerPedidos } from '../../api/mesero'
import type { EstadoPedido, Modalidad, Pedido } from '../../types'

const siguiente: Partial<Record<EstadoPedido, EstadoPedido>> = {
  Pendiente: 'En preparación',
  'En preparación': 'Listo',
  Listo: 'Entregado',
}
const estados: EstadoPedido[] = ['Pendiente', 'En preparación', 'Listo', 'Entregado']

function codigo(pedido: Pedido) { return `#BT-${String(pedido.id).slice(-4).padStart(4, '0')}` }
function fechaLocal(fecha: string) {
  const date = new Date(fecha)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function MeseroView() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [seleccionado, setSeleccionado] = useState<number | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroModalidad, setFiltroModalidad] = useState('')
  const [soloHoy, setSoloHoy] = useState(true)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actualizando, setActualizando] = useState(false)

  const cargar = useCallback(async () => {
    try { setPedidos(await obtenerPedidos()); setError(null) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudieron cargar los pedidos.') }
    finally { setCargando(false) }
  }, [])

  useEffect(() => { void cargar(); const timer = window.setInterval(() => { void cargar() }, 5000); return () => window.clearInterval(timer) }, [cargar])

  const filtrados = useMemo(() => pedidos.filter(pedido => {
    const coincideCodigo = codigo(pedido).toLowerCase().includes(busqueda.trim().toLowerCase())
    const coincideEstado = !filtroEstado || pedido.estado === filtroEstado
    const modalidad: Modalidad = pedido.mesa ? 'mesa' : 'llevar'
    const coincideModalidad = !filtroModalidad || modalidad === filtroModalidad
    return coincideCodigo && coincideEstado && coincideModalidad && (!soloHoy || fechaLocal(pedido.fecha) === fechaLocal(new Date().toISOString()))
  }).sort((a, b) => b.id - a.id), [pedidos, busqueda, filtroEstado, filtroModalidad, soloHoy])
  const pedidoElegido = filtrados.find(pedido => pedido.id === seleccionado) ?? filtrados[0]

  async function cambiarFase(pedido: Pedido) {
    const estado = siguiente[pedido.estado]
    if (!estado) return
    setActualizando(true); setError(null)
    try { await avanzarPedido(pedido.id, estado); setSeleccionado(pedido.id); await cargar() }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo avanzar el pedido.') }
    finally { setActualizando(false) }
  }

  const fechaHoy = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'long' }).format(new Date())

  return (
    <main className="mesero-content">
      <div className="mesero-page-heading"><span>OPERACIÓN</span><h1>Gestión de pedidos</h1><p>Avanza cada fase y el cliente verá el cambio inmediatamente.</p></div>
      {error && <div className="alert alert-danger" role="alert">{error}<button type="button" className="btn-close float-end" aria-label="Cerrar" onClick={() => setError(null)}/></div>}
      <div className="mesero-filters">
        <label className="mesero-search"><i className="bi bi-search"/><input value={busqueda} onChange={event => setBusqueda(event.target.value)} placeholder="Buscar por código..." aria-label="Buscar por código"/></label>
        <div className="mesero-selects">
          <select className="form-select" aria-label="Estado" value={filtroEstado} onChange={event => setFiltroEstado(event.target.value)}><option value="">Todos los estados</option>{estados.map(estado => <option key={estado}>{estado}</option>)}</select>
          <select className="form-select" aria-label="Modalidad" value={filtroModalidad} onChange={event => setFiltroModalidad(event.target.value)}><option value="">Modalidad</option><option value="mesa">En restaurante</option><option value="llevar">Para llevar</option></select>
          <select className="form-select" aria-label="Fecha" value={soloHoy ? 'hoy' : 'todos'} onChange={event => setSoloHoy(event.target.value === 'hoy')}><option value="hoy">Hoy, {fechaHoy}</option><option value="todos">Todas las fechas</option></select>
        </div>
      </div>
      <section className="mesero-orders-panel">
        {cargando ? <div className="mesero-state"><span className="spinner-border spinner-border-sm me-2"/>Cargando pedidos…</div> : <>
          {pedidoElegido ? <div className="mesero-highlight"><div><strong>{codigo(pedidoElegido)}</strong><p>{pedidoElegido.mesa ? `Mesa ${String(pedidoElegido.mesa).padStart(2, '0')}` : 'Para llevar'} · {pedidoElegido.items.map(item => item.nombre).join(' + ')}</p><small>Fase actual: {pedidoElegido.estado}</small></div>{siguiente[pedidoElegido.estado] && <button type="button" className="mesero-next-button" onClick={() => void cambiarFase(pedidoElegido)} disabled={actualizando}>Siguiente fase: {siguiente[pedidoElegido.estado]} <i className="bi bi-chevron-right"/></button>}</div> : <div className="mesero-empty-highlight">{filtrados.length === 0 ? 'No hay pedidos que coincidan con los filtros.' : 'Selecciona un pedido.'}</div>}
          <div className="table-responsive"><table className="table mesero-orders-table align-middle mb-0"><thead><tr><th>PEDIDO</th><th>HORA</th><th>MODALIDAD</th><th>TOTAL</th><th>ESTADO</th><th/></tr></thead><tbody>
            {filtrados.map(pedido => <tr key={pedido.id} className={pedido.id === pedidoElegido?.id ? 'selected' : ''} onClick={() => setSeleccionado(pedido.id)} tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') setSeleccionado(pedido.id) }}><td><strong>{codigo(pedido)}</strong></td><td>{new Date(pedido.fecha).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}</td><td>{pedido.mesa ? `Mesa ${String(pedido.mesa).padStart(2, '0')}` : 'Para llevar'}</td><td><strong>${pedido.total.toFixed(2)}</strong></td><td><span className={`mesero-status status-${pedido.estado === 'Pendiente' ? 'pending' : pedido.estado === 'En preparación' ? 'preparing' : pedido.estado === 'Listo' ? 'ready' : 'done'}`}>{pedido.estado}</span></td><td><i className="bi bi-chevron-right text-secondary"/></td></tr>)}
          </tbody></table></div>
        </>}
      </section>
    </main>
  )
}
