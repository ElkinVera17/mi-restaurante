import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { solicitar } from '../../api/httpClient'
import type { ErrorRespuesta } from '../../types'

export type Rol = 'cliente' | 'gerente' | 'cocina' | 'mesero'
export interface UsuarioSesion { nombre: string; rol: Rol; correo: string }

const roles: { id: Rol; nombre: string; icono: string; correo?: string; ruta: string }[] = [
  { id: 'cliente', nombre: 'Cliente', icono: 'bi-person', correo: 'cliente@brisa.com', ruta: '/cliente' },
  { id: 'gerente', nombre: 'Gerente', icono: 'bi-grid', correo: 'gerente@brisa.com', ruta: '/gerente' },
  { id: 'cocina', nombre: 'Cocinero', icono: 'bi-egg-fried', correo: 'cocina@brisa.com', ruta: '/cocina' },
  { id: 'mesero', nombre: 'Mesero', icono: 'bi-journal-text', correo: 'mesero@brisa.com', ruta: '/mesero' },
]

export default function LoginView({ onEnter }: { onEnter: (usuario: UsuarioSesion) => void }) {
  const [seleccionado, setSeleccionado] = useState<Rol>('cliente')
  const [correo, setCorreo] = useState('cliente@brisa.com')
  const [password, setPassword] = useState('123')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const rol = roles.find(item => item.id === seleccionado)!

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCargando(true)
    setError(null)
    try {
      const respuesta = await solicitar({ metodo: 'POST', ruta: '/api/auth/login', datos: { correo, password } })
      const data = JSON.parse(respuesta.texto) as { estado: string; usuario?: UsuarioSesion } & ErrorRespuesta
      if (respuesta.estado !== 200 || !data.usuario) throw new Error(data.mensaje || 'No se pudo iniciar sesión.')
      if (data.usuario.rol !== seleccionado) throw new Error('Las credenciales no corresponden al perfil seleccionado.')
      onEnter(data.usuario)
      navigate(rol.ruta)
    } catch (cause) {
      const mensaje = cause instanceof Error ? cause.message : 'No se pudo conectar con el servidor.'
      setError(mensaje)
    } finally {
      setCargando(false)
    }
  }

  function seleccionarRol(id: Rol) {
    setSeleccionado(id)
    const siguiente = roles.find(item => item.id === id)
    if (siguiente?.correo) setCorreo(siguiente.correo)
    setError(null)
  }

  return (
    <main className="login-screen">
      <section className="login-welcome">
        <div className="login-brand"><div className="login-logo">B</div><div><strong>Brisa &amp; Trópico</strong><span>COCINA DEL MAR</span></div></div>
        <div className="welcome-copy"><p className="login-eyebrow">BIENVENIDO</p><h1>Una experiencia para cada rol.</h1><p className="welcome-description">Selecciona tu perfil para acceder a las herramientas que necesitas.</p></div>
        <p className="welcome-footer">Brisa &amp; Trópico · Sistema de pedidos</p>
      </section>

      <section className="login-access">
        <form className="access-content" onSubmit={entrar}>
          <p className="login-eyebrow access-eyebrow">ACCESO AL SISTEMA</p>
          <h2>¿Cómo deseas ingresar?</h2>
          <p className="access-subtitle">Elige un perfil para continuar.</p>
          <div className="role-grid" role="radiogroup" aria-label="Selecciona un perfil">
            {roles.map(item => <button type="button" role="radio" aria-checked={seleccionado === item.id} key={item.id} className={`role-card ${seleccionado === item.id ? 'selected' : ''}`} onClick={() => seleccionarRol(item.id)}>
              {seleccionado === item.id && <span className="role-check"><i className="bi bi-check-lg" /></span>}
              <span className="role-icon"><i className={`bi ${item.icono}`} /></span><span className="role-copy"><strong>{item.nombre}</strong><small>{item.id === 'gerente' ? 'Estadísticas y ventas del negocio' : item.id === 'cocina' ? 'Comandas y cantidad de platos' : item.id === 'mesero' ? 'Órdenes, mesas y reservas' : 'Explorar menú y realizar pedidos'}</small></span>
            </button>)}
          </div>
          <div className="login-fields">
            <label className="form-label" htmlFor="login-correo">Correo electrónico</label>
            <input id="login-correo" className="form-control form-control-lg" type="email" autoComplete="username" required value={correo} onChange={event => setCorreo(event.target.value)} />
            <label className="form-label mt-3" htmlFor="login-password">Contraseña</label>
            <input id="login-password" className="form-control form-control-lg" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} />
          </div>
          {error && <div role="alert" className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}
          <button type="submit" className="btn login-enter" disabled={cargando}>{cargando ? 'Ingresando…' : `Entrar como ${rol.nombre.toLocaleLowerCase('es')}`} <i className="bi bi-chevron-right" /></button>
          <p className="login-note">Prototipo académico: prueba con la contraseña 123.</p>
        </form>
      </section>
    </main>
  )
}
