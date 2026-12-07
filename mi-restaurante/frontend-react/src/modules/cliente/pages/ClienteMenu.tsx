import { useEffect, useMemo, useRef, useState } from 'react'
import { solicitar } from '../../../api/httpClient'
import { useCart } from '../../../context/CartContext'
import type { MenuRespuesta, Pedido, Plato } from '../../../types'
import { formatearMoneda } from '../../../utils/moneda'

export default function ClienteMenu() {
  const { agregar } = useCart()
  const [platos, setPlatos] = useState<Plato[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todos')
  const [ultimoPedido, setUltimoPedido] = useState<Pedido | null>(null)
  const seccionMenu = useRef<HTMLElement>(null)

  useEffect(() => {
    let cancelado = false

    async function cargarMenu() {
      try {
        const info = await solicitar({ metodo: 'GET', ruta: '/api/menu' })
        if (cancelado) return
        if (info.estado === 200) {
          const data: MenuRespuesta = JSON.parse(info.texto)
          setPlatos(data.platos)
        } else {
          setError('No se pudo cargar el menú.')
        }
      } catch {
        if (!cancelado) setError('No hay conexión con el servidor.')
      } finally {
        if (!cancelado) setCargando(false)
      }
    }

    cargarMenu()
    return () => {
      cancelado = true
    }
  }, [])

  useEffect(() => {
    const idPedido = localStorage.getItem('brisa-ultimo-pedido')
    if (!idPedido) return
    let cancelado = false
    const cargarEstado = async () => {
      try {
        const respuesta = await solicitar({ metodo: 'GET', ruta: '/api/pedidos?incluirFinalizados=true' })
        if (cancelado || respuesta.estado < 200 || respuesta.estado >= 300) return
        const datos = JSON.parse(respuesta.texto) as { pedidos: Pedido[] }
        setUltimoPedido(datos.pedidos.find(pedido => String(pedido.id) === idPedido) ?? null)
      } catch { /* Se conserva el último estado conocido si la conexión falla. */ }
    }
    void cargarEstado()
    const timer = window.setInterval(() => { void cargarEstado() }, 5000)
    return () => { cancelado = true; window.clearInterval(timer) }
  }, [])

  const categorias = useMemo(() => ['Todos', ...new Set(platos.map(p => p.categoria))], [platos])

  const platosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return platos.filter(
      p =>
        p.disponible &&
        p.stock > 0 &&
        (categoria === 'Todos' || p.categoria === categoria) &&
        (termino === '' ||
          p.nombre.toLowerCase().includes(termino) ||
          p.descripcion.toLowerCase().includes(termino)),
    )
  }, [platos, busqueda, categoria])

  return (
    <>
      {/* Hero */}
      <header className="hero-section container-fluid py-5 mb-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-5">
              <p className="text-success fw-bold small mb-2">SABORES DEL TRÓPICO</p>
              <h1 className="display-4 fw-bold text-dark lh-sm mb-3">
                El mar en tu mesa,
                <br />
                <span className="text-danger">fresco cada día.</span>
              </h1>
              <p className="text-muted fs-5 mb-4">
                Ingredientes locales, pesca responsable y ese toque tropical que convierte cada plato en una escapada.
              </p>
              <button
                type="button"
                className="btn btn-danger btn-lg rounded-3 px-4 shadow-sm"
                onClick={() => seccionMenu.current?.scrollIntoView({ behavior: 'smooth' })}
              >
                Explorar el menú <i className="bi bi-chevron-right"></i>
              </button>
            </div>
            <div className="col-lg-7">
              <div className="hero-img rounded-4 shadow"></div>
            </div>
          </div>
        </div>
      </header>

      {ultimoPedido && <section className="container mb-4" aria-live="polite"><div className="alert alert-info d-flex flex-wrap justify-content-between align-items-center gap-2 mb-0"><span><strong>Pedido #BT-{String(ultimoPedido.id).slice(-4).padStart(4, '0')}</strong> · Estado actual: <strong>{ultimoPedido.estado}</strong></span><small>Esta información se actualiza automáticamente.</small></div></section>}

      {/* Menú */}
      <main className="container pb-5" ref={seccionMenu}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-dark">¿Qué se te antoja hoy?</h2>
          <input
            type="text"
            className="form-control w-auto rounded-pill px-4"
            placeholder="Buscar un plato..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
        </div>

        <div className="d-flex gap-2 mb-4 overflow-auto pb-2">
          {categorias.map(cat => (
            <button
              key={cat}
              type="button"
              className={`btn btn-sm rounded-pill px-3 text-nowrap ${
                categoria === cat ? 'btn-dark' : 'btn-outline-secondary'
              }`}
              onClick={() => setCategoria(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {cargando && (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}

        {!cargando && !error && platosFiltrados.length === 0 && (
          <p className="text-muted text-center py-5">No encontramos platos con ese criterio.</p>
        )}

        <div className="row g-4">
          {platosFiltrados.map(plato => (
            <div className="col-12 col-md-6 col-lg-4" key={plato.id}>
              <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="position-relative">
                  <img
                    src={plato.imagen}
                    className="card-img-top object-fit-cover"
                    style={{ height: '200px' }}
                    alt={plato.nombre}
                  />
                  <span className="position-absolute top-0 start-0 bg-warning text-dark px-3 py-1 m-3 rounded-pill fw-bold small">
                    Más pedido
                  </span>
                </div>
                <div className="card-body d-flex flex-column p-4">
                  <small className="text-success fw-bold mb-1">{plato.categoria.toUpperCase()}</small>
                  <h5 className="card-title fw-bold text-dark mb-2">{plato.nombre}</h5>
                  <p className="card-text text-muted small flex-grow-1">{plato.descripcion}</p>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="fs-4 fw-bold text-dark">{formatearMoneda(plato.precio)}</span>
                    <button
                      type="button"
                      className="btn btn-danger rounded-3 px-3 fw-bold"
                      onClick={() => agregar(plato)}
                    >
                      <i className="bi bi-plus-lg"></i> Agregar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
