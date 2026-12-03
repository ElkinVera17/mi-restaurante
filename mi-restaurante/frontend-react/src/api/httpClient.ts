import type { RespuestaHttp } from '../types'

// Sin VITE_API_URL se usa el mismo origen; en desarrollo el proxy de Vite lo envía a localhost:3000.
const BASE_URL: string = import.meta.env.VITE_API_URL || window.location.origin

interface OpcionesSolicitud {
  formato?: string
  metodo: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  ruta: string
  datos?: unknown
}

export async function solicitar({
  formato = 'json',
  metodo,
  ruta,
  datos,
}: OpcionesSolicitud): Promise<RespuestaHttp> {
  const url = new URL(ruta, BASE_URL)
  if (formato) url.searchParams.set('formato', formato)

  const opciones: RequestInit = { method: metodo }
  if (datos !== undefined) {
    opciones.headers = { 'Content-Type': 'application/json' }
    opciones.body = JSON.stringify(datos)
  }

  const respuesta = await fetch(url, opciones)
  const texto = await respuesta.text()
  return { metodo, url: String(url), estado: respuesta.status, texto }
}
