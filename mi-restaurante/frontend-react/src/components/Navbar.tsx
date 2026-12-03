import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatearMoneda } from '../utils/moneda'

const claseEnlace = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'text-decoration-none text-dark fw-semibold border-bottom border-danger border-2 pb-1'
    : 'text-decoration-none text-secondary'

export default function Navbar() {
  const { totalItems, totalPrice } = useCart()

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top py-3">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/cliente">
          <div className="logo-circle text-white fw-bold">B</div>
          <div>
            <h5 className="mb-0 fw-bold text-dark">Brisa & Trópico</h5>
            <small className="text-muted" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>
              COCINA DEL MAR
            </small>
          </div>
        </Link>

        <div className="d-flex align-items-center gap-3">
          <NavLink to="/cliente" end className={claseEnlace}>
            Menú
          </NavLink>
          <NavLink to="/cliente/carrito" className={claseEnlace}>
            Mi pedido
          </NavLink>
        </div>

        <Link
          to="/cliente/carrito"
          className="btn btn-outline-dark rounded-pill px-3 d-flex align-items-center gap-2"
        >
          <i className="bi bi-cart2"></i>
          <span className="badge bg-danger rounded-pill">{totalItems}</span>
          <span>{formatearMoneda(totalPrice)}</span>
        </Link>
      </div>
    </nav>
  )
}
