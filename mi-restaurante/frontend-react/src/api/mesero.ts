import { solicitar } from './httpClient'
import type { EstadoMesa, EstadoPedido, Mesa, Pedido } from '../types'

async function leer<T>(metodo: 'GET' | 'PATCH', ruta: string, datos?: unknown): Promise<T> {
  const respuesta = await solicitar({ metodo, ruta, datos })
  const contenido: unknown = JSON.parse(respuesta.texto)
  if (respuesta.estado < 200 || respuesta.estado >= 300) {
    const mensaje = typeof contenido === 'object' && contenido !== null && 'mensaje' in contenido
      ? String(contenido.mensaje)
      : 'No se pudo completar la solicitud.'
    throw new Error(mensaje)
  }
  return contenido as T
}

export async function obtenerPedidos(): Promise<Pedido[]> {
  const respuesta = await leer<{ pedidos: Pedido[] }>('GET', '/api/pedidos?incluirFinalizados=true')
  return respuesta.pedidos
}

export async function avanzarPedido(id: number, estado: EstadoPedido): Promise<void> {
  await leer<{ pedido: Pedido }>('PATCH', `/api/pedidos/${id}/estado`, { estado })
}

export async function obtenerMesas(): Promise<Mesa[]> {
  const respuesta = await leer<{ mesas: Mesa[] }>('GET', '/api/mesas')
  return respuesta.mesas
}

export async function actualizarMesa(id: number, estado: EstadoMesa, reserva?: { fecha: string; hora: string }): Promise<void> {
  await leer<{ mesa: Mesa }>('PATCH', `/api/mesas/${id}`, { estado, reserva })
}
