import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

export interface PanelMenuItem { label: string; to: string; icon: string; count?: number }

interface PanelLayoutProps {
  titulo: string
  usuario: { nombre: string; iniciales: string }
  items: PanelMenuItem[]
  onLogout: () => void
  children: React.ReactNode
}

export default function PanelLayout({ titulo, usuario, items, onLogout, children }: PanelLayoutProps) {
  const [sidebarAbierto, setSidebarAbierto] = useState(true)
  const navigate = useNavigate()
  return (
    <div className={`mesero-shell ${sidebarAbierto ? '' : 'mesero-shell-collapsed'}`}>
      {sidebarAbierto && <button className="mesero-mobile-scrim" aria-label="Cerrar menú" onClick={() => setSidebarAbierto(false)} />}
      <aside className="mesero-sidebar">
        <div className="mesero-brand"><span className="mesero-logo">B</span><span><strong>Brisa &amp; Trópico</strong><small>COCINA DEL MAR</small></span></div>
        <div className="mesero-nav-caption">MI PANEL</div>
        <nav className="mesero-nav">{items.map(item => <NavLink key={item.to} end className={({ isActive }) => `mesero-nav-link ${isActive ? 'active' : ''}`} to={item.to}><i className={`bi ${item.icon}`} /><span>{item.label}</span>{item.count !== undefined && <b>{item.count}</b>}</NavLink>)}</nav>
        <div className="mesero-sidebar-bottom">
          <button className="mesero-logout" onClick={() => { onLogout(); navigate('/login', { replace: true }) }}><i className="bi bi-chevron-left" />Cerrar sesión</button>
          <div className="mesero-profile"><span className="mesero-avatar">{usuario.iniciales}</span><span><strong>{usuario.nombre}</strong><small>Sesión activa</small></span></div>
        </div>
      </aside>
      <div className="mesero-workspace">
        <header className="mesero-topbar"><div><strong>Brisa &amp; Trópico</strong><small>Panel de {titulo.toLocaleLowerCase('es')}</small></div><div className="mesero-top-actions"><span className="mesero-open-pill">Abierto</span><button className="mesero-toggle" aria-label={sidebarAbierto ? 'Colapsar menú' : 'Expandir menú'} onClick={() => setSidebarAbierto(value => !value)}><i className={`bi ${sidebarAbierto ? 'bi-chevron-left' : 'bi-list'}`} /></button></div></header>
        {children}
      </div>
    </div>
  )
}
