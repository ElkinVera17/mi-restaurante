import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { obtenerPedidos } from '../../api/mesero'
import { useEffect } from 'react'
import type { Pedido } from '../../types'

export default function MeseroLayout({ onLogout }: { onLogout: () => void }) {
  const [sidebarAbierto, setSidebarAbierto] = useState(true)
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    let activo = true
    const cargar = () => obtenerPedidos().then(datos => { if (activo) setPedidos(datos) }).catch(() => undefined)
    void cargar()
    const timer = window.setInterval(cargar, 5000)
    return () => { activo = false; window.clearInterval(timer) }
  }, [])

  const activos = pedidos.filter(pedido => pedido.estado !== 'Entregado').length

  return (
    <div className={`mesero-shell ${sidebarAbierto ? '' : 'mesero-shell-collapsed'}`}>
      {sidebarAbierto && <button className="mesero-mobile-scrim" aria-label="Cerrar menú" onClick={() => setSidebarAbierto(false)} />}
      <aside className="mesero-sidebar">
        <div className="mesero-brand"><span className="mesero-logo">B</span><span><strong>Brisa &amp; Trópico</strong><small>COCINA DEL MAR</small></span></div>
        <div className="mesero-nav-caption">MI PANEL</div>
        <nav className="mesero-nav">
          <NavLink end to="/mesero" className={({ isActive }) => `mesero-nav-link ${isActive ? 'active' : ''}`}><i className="bi bi-receipt"/><span>Órdenes</span><b>{activos}</b></NavLink>
          <NavLink to="/mesero/mesas" className={({ isActive }) => `mesero-nav-link ${isActive ? 'active' : ''}`}><i className="bi bi-table"/><span>Mesas y reservas</span></NavLink>
        </nav>
        <div className="mesero-sidebar-bottom">
          <button className="mesero-logout" onClick={() => { onLogout(); navigate('/login', { replace: true }) }}><i className="bi bi-chevron-left"/>Cerrar sesión</button>
          <div className="mesero-profile"><span className="mesero-avatar">ME</span><span><strong>Mesero</strong><small>Sesión activa</small></span></div>
        </div>
      </aside>
      <div className="mesero-workspace">
        <header className="mesero-topbar"><div><strong>Brisa &amp; Trópico</strong><small>Panel de mesero</small></div><div className="mesero-top-actions"><span className="mesero-open-pill">Abierto</span><button className="mesero-toggle" aria-label="Colapsar menú" onClick={() => setSidebarAbierto(value => !value)}><i className={`bi ${sidebarAbierto ? 'bi-chevron-left' : 'bi-list'}`}/></button></div></header>
        <Outlet />
      </div>
    </div>
  )
}
