import { solicitar } from './httpClient'
import type { ErrorRespuesta, ResumenGerencial } from '../types'

export async function obtenerResumenGerencial(): Promise<ResumenGerencial> {
  const respuesta = await solicitar({ metodo: 'GET', ruta: '/api/gerente/resumen' })
  let datos: unknown
  try { datos = JSON.parse(respuesta.texto) as unknown }
  catch { throw new Error('El servidor devolvió una respuesta no válida.') }
  if (respuesta.estado < 200 || respuesta.estado >= 300) {
    const error = datos as Partial<ErrorRespuesta>
    throw new Error(error.mensaje || 'No se pudo cargar el resumen gerencial.')
  }
  return datos as ResumenGerencial
}
