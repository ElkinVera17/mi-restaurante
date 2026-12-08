import type { VentaDiaria } from '../../types'
import { formatoMoneda, formatoFechaCorta } from '../../utils/formatoGerencial'

export default function GraficoVentas({ ventas, cargando, error }: { ventas: VentaDiaria[]; cargando: boolean; error: boolean }) {
  const maximo = Math.max(3000, ...ventas.map(dia => dia.ventas))
  const techo = Math.ceil(maximo / 1000) * 1000
  const ticks = Array.from({ length: techo / 1000 + 1 }, (_, indice) => indice * 1000)
  const maxValor = Math.max(...ventas.map(dia => dia.ventas), 0)
  return <section className="gerente-panel gerente-chart-panel">
    <div className="gerente-panel-heading"><div><h2>Ritmo de ventas</h2><p>Ingresos de los últimos 7 días</p></div><select className="gerente-chart-select" aria-label="Periodo"><option>Últimos 7 días</option></select></div>
    {cargando ? <div className="gerente-panel-state"><span className="spinner-border spinner-border-sm me-2" />Cargando ventas…</div> : error ? <div className="gerente-panel-state">No se pudieron cargar las ventas.</div> : ventas.length === 0 ? <div className="gerente-panel-state">Todavía no hay ventas para mostrar.</div> : <div className="gerente-chart" role="img" aria-label="Ventas diarias de los últimos siete días">
      <div className="gerente-chart-y">{ticks.map((tick, index) => <div key={index}>{tick === 0 ? '$0' : `$${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k`}</div>)}</div>
      <div className="gerente-chart-plot"><div className="gerente-chart-grid">{ticks.map((_, index) => <span key={index} />)}</div><div className="gerente-chart-bars">{ventas.map(dia => <div className="gerente-bar-column" key={dia.fecha}><div className={`gerente-bar ${dia.ventas === maxValor && maxValor > 0 ? 'gerente-bar-high' : ''}`} style={{ height: `${Math.max(1, dia.ventas / techo * 100)}%` }} title={`${formatoFechaCorta(dia.fecha)}: ${formatoMoneda(dia.ventas)}`} aria-label={`${formatoFechaCorta(dia.fecha)} ${formatoMoneda(dia.ventas)}`} /><small>{formatoFechaCorta(dia.fecha)}</small></div>)}</div></div>
    </div>}
  </section>
}
