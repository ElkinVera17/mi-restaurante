import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import { CartProvider } from './context/CartContext'
import ClienteCarrito from './modules/cliente/pages/ClienteCarrito'
import ClienteMenu from './modules/cliente/pages/ClienteMenu'
import CocinaDashboard from './modules/cocina/pages/CocinaDashboard'
import MeseroView from './modules/mesero'
import MeseroLayout from './components/mesero/MeseroLayout'
import MeseroMesas from './pages/mesero/MeseroMesas'
import GerenteView from './pages/gerente/GerenteView'
import PanelLayout from './components/panel/PanelLayout'
import LoginView, { type UsuarioSesion } from './modules/login/LoginView'

const STORAGE_KEY = 'brisa-usuario'

function cargarUsuario(): UsuarioSesion | null {
  try {
    const dato = localStorage.getItem(STORAGE_KEY)
    if (!dato) return null
    const usuario = JSON.parse(dato) as UsuarioSesion
    if (typeof usuario.nombre === 'string' && typeof usuario.correo === 'string' && ['cliente', 'cocina', 'mesero', 'gerente'].includes(usuario.rol)) return usuario
  } catch { /* La sesión inválida se elimina debajo. */ }
  localStorage.removeItem(STORAGE_KEY)
  return null
}

function AppRoutes() {
  const location = useLocation()
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(cargarUsuario)
  const login = location.pathname === '/' || location.pathname === '/login'
  const cocina = location.pathname.startsWith('/cocina')
  const mesero = location.pathname.startsWith('/mesero')
  const gerente = location.pathname.startsWith('/gerente')

  function ingresar(sesion: UsuarioSesion) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sesion))
    setUsuario(sesion)
  }

  function cerrarSesion() {
    localStorage.removeItem(STORAGE_KEY)
    setUsuario(null)
  }

  return (
    <>
      {!login && !cocina && !mesero && !gerente && <Navbar />}
      <Routes>
        <Route path="/" element={<LoginView onEnter={ingresar} />} />
        <Route path="/login" element={<LoginView onEnter={ingresar} />} />
        <Route path="/cliente" element={usuario ? <ClienteMenu /> : <Navigate to="/login" replace />} />
        <Route path="/cliente/carrito" element={usuario ? <ClienteCarrito /> : <Navigate to="/login" replace />} />
        <Route path="/mesero" element={usuario?.rol === 'mesero' ? <MeseroLayout onLogout={cerrarSesion} /> : <Navigate to="/login" replace />}>
          <Route index element={<MeseroView />} />
          <Route path="mesas" element={<MeseroMesas />} />
        </Route>
        <Route path="/cocina" element={usuario?.rol === 'cocina' ? <CocinaDashboard usuario={usuario} onLogout={cerrarSesion} /> : <Navigate to="/login" replace />} />
        <Route path="/gerente" element={usuario?.rol === 'gerente' ? <PanelLayout titulo="Gerente" usuario={{ nombre: 'Gerente', iniciales: 'GE' }} onLogout={cerrarSesion} items={[{ label: 'Estadísticas y ventas', to: '/gerente', icon: 'bi-grid' }]}><GerenteView /></PanelLayout> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return <BrowserRouter><CartProvider><AppRoutes /></CartProvider></BrowserRouter>
}
