import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { solicitar } from '../../../api/httpClient'
import { useCart } from '../../../context/CartContext'
import type { ErrorRespuesta, Modalidad, PedidoPayload } from '../../../types'
import { calcularResumen, formatearMoneda } from '../../../utils/moneda'

// Igual que en la versión Vanilla, la mesa está fija mientras no exista el módulo de mesero.
const MESA_DEMO = 5

export default function ClienteCarrito() {
  const { items, totalPrice, eliminar, cambiarCantidad, actualizarNota, vaciar } = useCart()
  const navigate = useNavigate()
  const [modalidad, setModalidad] = useState<Modalidad>('mesa')
  const [notaAbierta, setNotaAbierta] = useState<number | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { subtotal, impuestos, total } = calcularResumen(totalPrice)

  async function confirmarPedido() {
    if (items.length === 0) {
      alert('El carrito está vacío')
      return
    }

    const payload: PedidoPayload = {
      modalidad,
      mesa: modalidad === 'mesa' ? MESA_DEMO : null,
      items: items.map(i => ({ id: i.id, cantidad: i.cantidad, nota: i.nota })),
    }

    setEnviando(true)
    setError(null)
    try {
      const info = await solicitar({ metodo: 'POST', ruta: '/api/pedidos', datos: payload })

      if (info.estado === 201) {
        const creado = JSON.parse(info.texto) as { pedido: { id: number } }
        localStorage.setItem('brisa-ultimo-pedido', String(creado.pedido.id))
        alert('¡Pedido confirmado! La cocina lo está preparando.')
        vaciar()
        navigate('/cliente')
      } else {
        const err: ErrorRespuesta = JSON.parse(info.texto)
        setError(err.mensaje)
      }
    } catch {
      setError('No hay conexión con el servidor.')
    } finally {
      setEnviando(false)
    }
  }

  if (items.length === 0) {
    return (
      <main className="container py-5">
        <div className="card border-0 shadow-sm rounded-4 text-center p-5">
          <i className="bi bi-cart2 display-3 text-secondary"></i>
          <h3 className="fw-bold mt-3">Tu carrito está vacío</h3>
          <p className="text-muted">Agrega algunos platos del menú para empezar tu pedido.</p>
          <div>
            <Link to="/cliente" className="btn btn-danger rounded-3 px-4 fw-bold">
              Ver el menú
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="container py-5">
      <h2 className="fw-bold text-dark mb-4">Tu selección</h2>

      <div className="row g-4">
        {/* Lista de items */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className={`d-flex align-items-center justify-content-between ${
                    idx < items.length - 1 ? 'border-bottom pb-3 mb-3' : ''
                  }`}
                >
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={item.imagen}
                      className="rounded object-fit-cover"
                      style={{ width: '60px', height: '60px' }}
                      alt={item.nombre}
                    />
                    <div>
                      <h6 className="mb-0 fw-bold">{item.nombre}</h6>
                      <small className="text-muted">{item.categoria}</small>
                      <div>
                        {notaAbierta === item.id ? (
                          <input
                            type="text"
                            autoFocus
                            className="form-control form-control-sm mt-1"
                            placeholder="Ej: sin cebolla"
                            value={item.nota}
                            onChange={e => actualizarNota(item.id, e.target.value)}
                            onBlur={() => setNotaAbierta(null)}
                            onKeyDown={e => e.key === 'Enter' && setNotaAbierta(null)}
                          />
                        ) : (
                          <button
                            type="button"
                            className="btn btn-link text-success small text-decoration-none p-0"
                            onClick={() => setNotaAbierta(item.id)}
                          >
                            {item.nota ? `Nota: ${item.nota}` : 'Agregar nota'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <div className="input-group input-group-sm" style={{ width: '100px' }}>
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={item.cantidad <= 1}
                        onClick={() => cambiarCantidad(item.id, item.cantidad - 1)}
                      >
                        -
                      </button>
                      <input
                        type="text"
                        className="form-control text-center bg-white"
                        value={item.cantidad}
                        readOnly
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => cambiarCantidad(item.id, item.cantidad + 1)}
                      >
                        +
                      </button>
                    </div>
                    <span className="fw-bold" style={{ width: '70px', textAlign: 'right' }}>
                      {formatearMoneda(item.precio * item.cantidad)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger border-0"
                      aria-label={`Quitar ${item.nombre}`}
                      onClick={() => eliminar(item.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Resumen */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 resumen-sticky">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">Modalidad</h6>
              <div className="d-flex gap-2 mb-4">
                <button
                  type="button"
                  className={`btn w-50 p-3 text-start border-2 ${
                    modalidad === 'mesa' ? 'btn-outline-success active' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setModalidad('mesa')}
                >
                  <i className="bi bi-shop d-block fs-5 mb-1"></i> En el restaurante
                </button>
                <button
                  type="button"
                  className={`btn w-50 p-3 text-start border-2 ${
                    modalidad === 'llevar' ? 'btn-outline-success active' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setModalidad('llevar')}
                >
                  <i className="bi bi-bag d-block fs-5 mb-1"></i> Para llevar
                </button>
              </div>

              <h6 className="fw-bold mb-3">Resumen</h6>
              <div className="d-flex justify-content-between text-muted mb-1">
                <span>Subtotal</span>
                <span>{formatearMoneda(subtotal)}</span>
              </div>
              <div className="d-flex justify-content-between text-muted mb-3">
                <span>Impuestos (8%)</span>
                <span>{formatearMoneda(impuestos)}</span>
              </div>
              <div className="d-flex justify-content-between fw-bold fs-5 border-top pt-2 mb-4">
                <span>Total</span>
                <span>{formatearMoneda(total)}</span>
              </div>

              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              <button
                type="button"
                className="btn btn-danger btn-lg w-100 py-3 rounded-3 fw-bold"
                disabled={enviando}
                onClick={confirmarPedido}
              >
                {enviando ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                    Enviando...
                  </>
                ) : (
                  <>
                    Confirmar pedido <i className="bi bi-chevron-right"></i>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
