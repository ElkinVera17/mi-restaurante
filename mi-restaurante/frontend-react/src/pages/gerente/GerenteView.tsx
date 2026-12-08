import { useEffect, useState } from 'react'
import { obtenerResumenGerencial } from '../../api/gerenteApi'
import type { ResumenGerencial } from '../../types'
import TarjetaIndicador from '../../components/gerente/TarjetaIndicador'
import GraficoVentas from '../../components/gerente/GraficoVentas'
import ListaMasVendidos from '../../components/gerente/ListaMasVendidos'
import TablaPedidosRecientes from '../../components/gerente/TablaPedidosRecientes'
import { formatoMoneda, variacionPorcentual } from '../../utils/formatoGerencial'
import { descargarReporteGerencial } from '../../utils/reporteGerencial'

export default function GerenteView() {
  const [resumen, setResumen] = useState<ResumenGerencial | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    async function cargar() {
      try {
        const datos = await obtenerResumenGerencial()
        if (activo) { setResumen(datos); setError(null) }
      } catch (cause) {
        if (activo) setError(cause instanceof Error ? cause.message : 'No se pudo cargar el resumen gerencial.')
      } finally { if (activo) setCargando(false) }
    }
    void cargar()
    const timer = window.setInterval(() => { void cargar() }, 10_000)
    return () => { activo = false; window.clearInterval(timer) }
  }, [])

  const hoy = resumen?.indicadores.hoy
  const ayer = resumen?.indicadores.ayer
  const detalle = (actual: number | undefined, anterior: number | undefined) => {
    if (actual === undefined || anterior === undefined) return '—'
    const porcentaje = variacionPorcentual(actual, anterior)
    if (porcentaje === null) return '—'
    const valor = `${porcentaje >= 0 ? '+' : ''}${porcentaje.toFixed(1)}%`
    return <><b className={porcentaje < 0 ? 'gerente-change-negative' : 'gerente-change-positive'}>{valor}</b> <span>vs. ayer</span></>
  }
  const sinPedidos = hoy?.pedidos === 0
  const fallo = Boolean(error && !resumen)

  return <main className="mesero-content gerente-content">
    <div className="gerente-heading-row"><div className="mesero-page-heading gerente-page-heading"><span>ESTADÍSTICAS Y VENTAS</span><h1>Resumen gerencial</h1><p>Indicadores clave del rendimiento del restaurante.</p></div><button type="button" className="btn gerente-export-button" onClick={() => { if (resumen) descargarReporteGerencial(resumen) }} disabled={!resumen || Boolean(error)}><i className="bi bi-file-earmark-text" />Exportar reporte</button></div>
    {error && <div role="alert" className="alert alert-danger gerente-error">{error}</div>}
    <div className="gerente-metrics-grid">
      <TarjetaIndicador titulo="Ventas de hoy" valor={formatoMoneda(hoy?.ventas ?? 0)} icono="bi-grid" detalle={detalle(hoy?.ventas, ayer?.ventas)} cargando={cargando} vacio={fallo} />
      <TarjetaIndicador titulo="Pedidos totales" valor={String(hoy?.pedidos ?? 0)} icono="bi-receipt" detalle={detalle(hoy?.pedidos, ayer?.pedidos)} cargando={cargando} vacio={fallo} />
      <TarjetaIndicador titulo="Pedidos activos" valor={String(hoy?.activos ?? 0)} icono="bi-clock" detalle={<b className="gerente-change-positive">En curso</b>} cargando={cargando} vacio={fallo} />
      <TarjetaIndicador titulo="Ticket promedio" valor={formatoMoneda(hoy?.ticketPromedio ?? 0)} icono="bi-cart" detalle={detalle(hoy?.ticketPromedio, ayer?.ticketPromedio)} cargando={cargando} vacio={fallo} />
    </div>
    {sinPedidos && !cargando && <div className="gerente-empty-note">Todavía no se registran pedidos para hoy.</div>}
    <div className="row g-3 gerente-main-grid"><div className="col-12 col-lg-8"><GraficoVentas ventas={resumen?.ventasPorDia ?? []} cargando={cargando} error={fallo} /></div><div className="col-12 col-lg-4"><ListaMasVendidos platos={resumen?.masVendidos ?? []} cargando={cargando} error={fallo} /></div></div>
    <TablaPedidosRecientes pedidos={resumen?.pedidosRecientes ?? []} cargando={cargando} error={fallo} />
  </main>
}
