import type { ResumenGerencial } from '../types'
import { fechaLocalISO, formatoMoneda } from './formatoGerencial'

function campoCSV(valor: string | number): string {
  return `"${String(valor).replaceAll('"', '""')}"`
}

export function descargarReporteGerencial(resumen: ResumenGerencial): void {
  const filas: Array<Array<string | number>> = [
    ['Indicador', 'Valor'],
    ['Ventas de hoy', formatoMoneda(resumen.indicadores.hoy.ventas)],
    ['Pedidos totales', resumen.indicadores.hoy.pedidos],
    ['Pedidos activos', resumen.indicadores.hoy.activos],
    ['Ticket promedio', formatoMoneda(resumen.indicadores.hoy.ticketPromedio)],
    [], ['Ventas por día', 'Ventas'],
    ...resumen.ventasPorDia.map(dia => [dia.fecha, formatoMoneda(dia.ventas)]),
    [], ['Más vendidos', 'Unidades', 'Ingresos'],
    ...resumen.masVendidos.map(plato => [plato.nombre, plato.unidades, formatoMoneda(plato.ingresos)]),
  ]
  const contenido = `\uFEFF${filas.map(fila => fila.map(campoCSV).join(',')).join('\r\n')}`
  const enlace = document.createElement('a')
  const url = URL.createObjectURL(new Blob([contenido], { type: 'text/csv;charset=utf-8' }))
  enlace.href = url
  enlace.download = `reporte-gerencial-${fechaLocalISO(new Date())}.csv`
  enlace.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
