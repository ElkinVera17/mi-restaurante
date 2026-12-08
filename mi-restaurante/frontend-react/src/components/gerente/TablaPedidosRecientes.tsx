import type { Pedido } from '../../types'
import EstadoPedidoBadge from '../panel/EstadoPedidoBadge'
import { formatoMoneda } from '../../utils/formatoGerencial'

function codigo(pedido: Pedido): string { return `#BT-${String(pedido.id).slice(-4).padStart(4, '0')}` }

export default function TablaPedidosRecientes({ pedidos, cargando, error }: { pedidos: Pedido[]; cargando: boolean; error: boolean }) {
  return <section className="gerente-panel gerente-recent-panel"><div className="gerente-panel-heading"><div><h2>Pedidos recientes</h2><p>Actualización en tiempo real</p></div></div>
    {cargando ? <div className="gerente-panel-state"><span className="spinner-border spinner-border-sm me-2" />Cargando pedidos…</div> : error ? <div className="gerente-panel-state">No se pudieron cargar los pedidos.</div> : pedidos.length === 0 ? <div className="gerente-panel-state">Todavía no hay pedidos.</div> : <div className="table-responsive"><table className="table gerente-recent-table align-middle mb-0"><thead><tr><th>PEDIDO</th><th>HORA</th><th>MODALIDAD</th><th>TOTAL</th><th>ESTADO</th><th aria-label="Detalle" /></tr></thead><tbody>{pedidos.map(pedido => <tr key={pedido.id}><td><strong>{codigo(pedido)}</strong></td><td>{new Date(pedido.fecha).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}</td><td>{pedido.mesa ? `Mesa ${String(pedido.mesa).padStart(2, '0')}` : 'Para llevar'}</td><td><strong>{formatoMoneda(pedido.total)}</strong></td><td><EstadoPedidoBadge estado={pedido.estado} /></td><td><i className="bi bi-chevron-right" /></td></tr>)}</tbody></table></div>}
  </section>
}
