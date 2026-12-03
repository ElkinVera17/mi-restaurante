import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { solicitar } from '../../../api/httpClient'
import type { Plato, Pedido } from '../../../types'
import type { UsuarioSesion } from '../../login/LoginView'

type Vista = 'comandas' | 'inventario'
type PlatoNuevo = Omit<Plato, 'id' | 'disponible'>
const columnas = [
  { estado: 'Pendiente', titulo: 'Nuevos pedidos', clase: 'pending', siguiente: 'En preparación', accion: 'Avanzar estado' },
  { estado: 'En preparación', titulo: 'En preparación', clase: 'preparing', siguiente: 'Listo', accion: 'Avanzar estado' },
  { estado: 'Listo', titulo: 'Listos para entregar', clase: 'ready', siguiente: 'Entregado', accion: 'Entregar pedido' },
]
const platoInicial: PlatoNuevo = { nombre: '', descripcion: '', precio: 0, categoria: '', stock: 0, imagen: '' }

async function obtener<T>(ruta: string): Promise<T> {
  const respuesta = await solicitar({ metodo: 'GET', ruta })
  const datos = JSON.parse(respuesta.texto)
  if (respuesta.estado < 200 || respuesta.estado >= 300) throw new Error(datos.mensaje || 'No se pudieron cargar los datos.')
  return datos as T
}

export default function CocinaDashboard({ usuario, onLogout }: { usuario: UsuarioSesion; onLogout: () => void }) {
  const [vista, setVista] = useState<Vista>('comandas')
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [platos, setPlatos] = useState<Plato[]>([])
  const [stocks, setStocks] = useState<Record<number, number>>({})
  const [nuevoPlato, setNuevoPlato] = useState<PlatoNuevo>(platoInicial)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()

  const cargarPedidos = useCallback(async () => {
    try {
      const datos = await obtener<{ pedidos: Pedido[] }>('/api/pedidos')
      setPedidos(datos.pedidos)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Error al cargar comandas.') }
  }, [])

  const cargarPlatos = useCallback(async () => {
    try {
      const datos = await obtener<{ platos: Plato[] }>('/api/menu')
      setPlatos(datos.platos)
      setStocks(Object.fromEntries(datos.platos.map(plato => [plato.id, plato.stock])))
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Error al cargar inventario.') }
  }, [])

  useEffect(() => { void cargarPedidos(); void cargarPlatos() }, [cargarPedidos, cargarPlatos])
  useEffect(() => {
    if (vista !== 'comandas') return
    const timer = window.setInterval(() => { void cargarPedidos() }, 15000)
    return () => window.clearInterval(timer)
  }, [vista, cargarPedidos])

  async function cambiarEstado(id: number, estado: string) {
    setError(null)
    try {
      const respuesta = await solicitar({ metodo: 'PATCH', ruta: `/api/pedidos/${id}/estado`, datos: { estado } })
      if (respuesta.estado < 200 || respuesta.estado >= 300) throw new Error((JSON.parse(respuesta.texto) as { mensaje?: string }).mensaje || 'No se pudo actualizar el pedido.')
      await cargarPedidos()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el pedido.') }
  }

  async function guardarStock(id: number) {
    setError(null)
    try {
      const respuesta = await solicitar({ metodo: 'PATCH', ruta: `/api/menu/${id}/stock`, datos: { stock: Number(stocks[id]) } })
      if (respuesta.estado < 200 || respuesta.estado >= 300) throw new Error((JSON.parse(respuesta.texto) as { mensaje?: string }).mensaje || 'No se pudo guardar el stock.')
      await cargarPlatos()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo guardar el stock.') }
  }

  async function crearPlato(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCargando(true)
    setError(null)
    try {
      const respuesta = await solicitar({ metodo: 'POST', ruta: '/api/menu', datos: { ...nuevoPlato, precio: Number(nuevoPlato.precio), stock: Number(nuevoPlato.stock) } })
      if (respuesta.estado !== 201) throw new Error((JSON.parse(respuesta.texto) as { mensaje?: string }).mensaje || 'No se pudo crear el plato.')
      setNuevoPlato(platoInicial)
      setModalAbierto(false)
      await cargarPlatos()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo crear el plato.') }
    finally { setCargando(false) }
  }

  function salir() { onLogout(); navigate('/login', { replace: true }) }

  return (
    <div className="kitchen-app">
      <aside className="kitchen-sidebar">
        <div className="kitchen-brand"><div className="kitchen-logo">B</div><div><strong>Brisa &amp; Trópico</strong><small>COCINA DEL MAR</small></div></div>
        <div className="kitchen-nav-label">OPERACIÓN</div>
        <button className={`kitchen-nav-item ${vista === 'comandas' ? 'active' : ''}`} onClick={() => setVista('comandas')}><i className="bi bi-receipt-cutoff" /> Comandas de cocina</button>
        <button className={`kitchen-nav-item ${vista === 'inventario' ? 'active' : ''}`} onClick={() => setVista('inventario')}><i className="bi bi-box-seam" /> Inventario de Platos</button>
        <div className="kitchen-sidebar-bottom">
          <button className="kitchen-logout" onClick={salir}><i className="bi bi-box-arrow-left" /> Cerrar sesión</button>
          <div className="kitchen-profile"><span className="profile-avatar">{usuario.nombre.slice(0, 1).toUpperCase()}</span><span><strong>{usuario.nombre}</strong><small>Cocinero</small></span><i className="bi bi-three-dots" /></div>
        </div>
      </aside>

      <main className="kitchen-main">
        <header className="kitchen-header">
          <div><span className="kitchen-section-label">BRISA &amp; TRÓPICO / {vista === 'comandas' ? 'COCINA' : 'INVENTARIO'}</span><h1>{vista === 'comandas' ? 'Comandas activas' : 'Inventario de platos'}</h1></div>
          {vista === 'comandas' ? <div className="active-count"><span /> {pedidos.length} activas</div> : <button className="btn btn-primary" onClick={() => setModalAbierto(true)}><i className="bi bi-plus-lg me-2" />Nuevo Plato</button>}
        </header>
        {error && <div role="alert" className="alert alert-danger">{error}<button className="btn-close float-end" onClick={() => setError(null)} aria-label="Cerrar" /></div>}

        {vista === 'comandas' ? (
          <section className="kanban-board">
            {columnas.map(columna => {
              const lista = pedidos.filter(pedido => pedido.estado === columna.estado)
              return <div className={`kanban-column ${columna.clase}`} key={columna.estado}>
                <div className="kanban-heading"><span className="kanban-dot" /><h2>{columna.titulo}</h2><span className="kanban-number">{lista.length}</span></div>
                <div className="kanban-cards">{lista.length === 0 ? <div className="empty-column">No hay pedidos en esta etapa.</div> : lista.map(pedido => <article className="order-card" key={pedido.id}>
                  <div className="order-card-top"><strong>#BT-{String(pedido.id).slice(-4)}</strong><span><i className="bi bi-clock me-1" />{tiempoTranscurrido(pedido.fecha)}</span></div>
                  <div className="order-location"><i className="bi bi-geo-alt-fill" /> {pedido.mesa ? `Mesa ${pedido.mesa}` : 'Para llevar'} <span>{new Date(pedido.fecha).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}</span></div>
                  <div className="order-items">{pedido.items.map((item, index) => <div className="order-item" key={`${pedido.id}-${item.id}-${index}`}><span><b>{item.cantidad}×</b> {item.nombre}</span>{item.nota && <small><i className="bi bi-chat-left-text me-1" />{item.nota}</small>}</div>)}</div>
                  <button className="order-action" onClick={() => void cambiarEstado(pedido.id, columna.siguiente)}>{columna.accion}<i className="bi bi-arrow-right" /></button>
                </article>)}</div>
              </div>
            })}
          </section>
        ) : (
          <section className="inventory-panel">
            <div className="table-responsive"><table className="table align-middle kitchen-table"><thead><tr><th>Plato</th><th>Categoría</th><th>Precio</th><th>Stock disponible</th><th>Acción</th></tr></thead><tbody>
              {platos.map(plato => <tr key={plato.id}><td><div className="inventory-dish"><img src={plato.imagen} alt="" /><span><strong>{plato.nombre}</strong><small>{plato.descripcion}</small></span></div></td><td>{plato.categoria}</td><td>${plato.precio.toFixed(2)}</td><td><input aria-label={`Stock de ${plato.nombre}`} className="form-control stock-input" type="number" min="0" step="1" value={stocks[plato.id] ?? plato.stock} onChange={event => setStocks(current => ({ ...current, [plato.id]: Number(event.target.value) }))} /></td><td><button className="btn btn-outline-primary btn-sm" onClick={() => void guardarStock(plato.id)}>Guardar</button></td></tr>)}
            </tbody></table></div>
          </section>
        )}
      </main>

      {modalAbierto && <div className="kitchen-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setModalAbierto(false) }}>
        <div className="modal-dialog modal-dialog-centered kitchen-modal-dialog"><form className="modal-content kitchen-modal-content" onSubmit={crearPlato}>
          <div className="modal-header"><div><h2 className="modal-title fs-5">Nuevo plato</h2><p className="text-muted small mb-0">Añade un producto al menú y al inventario.</p></div><button type="button" className="btn-close" aria-label="Cerrar" onClick={() => setModalAbierto(false)} /></div>
          <div className="modal-body"><div className="row g-3">
            <div className="col-12"><label className="form-label" htmlFor="dish-name">Nombre</label><input id="dish-name" className="form-control" required value={nuevoPlato.nombre} onChange={event => setNuevoPlato({ ...nuevoPlato, nombre: event.target.value })} /></div>
            <div className="col-12"><label className="form-label" htmlFor="dish-description">Descripción</label><textarea id="dish-description" className="form-control" rows={2} required value={nuevoPlato.descripcion} onChange={event => setNuevoPlato({ ...nuevoPlato, descripcion: event.target.value })} /></div>
            <div className="col-md-6"><label className="form-label" htmlFor="dish-price">Precio</label><input id="dish-price" className="form-control" type="number" min="0.01" step="0.01" required value={nuevoPlato.precio || ''} onChange={event => setNuevoPlato({ ...nuevoPlato, precio: Number(event.target.value) })} /></div>
            <div className="col-md-6"><label className="form-label" htmlFor="dish-category">Categoría</label><input id="dish-category" className="form-control" required value={nuevoPlato.categoria} onChange={event => setNuevoPlato({ ...nuevoPlato, categoria: event.target.value })} /></div>
            <div className="col-md-6"><label className="form-label" htmlFor="dish-stock">Stock</label><input id="dish-stock" className="form-control" type="number" min="0" step="1" required value={nuevoPlato.stock} onChange={event => setNuevoPlato({ ...nuevoPlato, stock: Number(event.target.value) })} /></div>
            <div className="col-12"><label className="form-label" htmlFor="dish-image">URL de imagen</label><input id="dish-image" className="form-control" type="url" required value={nuevoPlato.imagen} onChange={event => setNuevoPlato({ ...nuevoPlato, imagen: event.target.value })} /></div>
          </div></div>
          <div className="modal-footer"><button type="button" className="btn btn-light" onClick={() => setModalAbierto(false)}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={cargando}>{cargando ? 'Guardando…' : 'Crear plato'}</button></div>
        </form></div>
      </div>}
    </div>
  )
}

function tiempoTranscurrido(fecha: string) {
  const minutos = Math.max(0, Math.floor((Date.now() - new Date(fecha).getTime()) / 60000))
  return minutos < 1 ? 'Ahora' : `${minutos} min`
}
