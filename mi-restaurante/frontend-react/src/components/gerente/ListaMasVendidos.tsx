import { Link } from 'react-router-dom'
import type { PlatoMasVendido } from '../../types'
import { formatoMoneda } from '../../utils/formatoGerencial'

export default function ListaMasVendidos({ platos, cargando, error }: { platos: PlatoMasVendido[]; cargando: boolean; error: boolean }) {
  return <section className="gerente-panel gerente-top-panel"><div className="gerente-panel-heading"><div><h2>Más vendidos</h2><p>Favoritos de hoy</p></div><Link to="/cliente" className="gerente-text-link">Ver menú</Link></div>
    {cargando ? <div className="gerente-panel-state"><span className="spinner-border spinner-border-sm me-2" />Cargando platos…</div> : error ? <div className="gerente-panel-state">No se pudieron cargar los platos.</div> : platos.length === 0 ? <div className="gerente-panel-state">Todavía no hay platos vendidos hoy.</div> : <ol className="gerente-best-list">{platos.map((plato, index) => <li key={plato.id}><span className="gerente-best-rank">{index + 1}</span><img src={plato.imagen} alt="" /><span className="gerente-best-copy"><strong>{plato.nombre}</strong><small>{plato.unidades} vendidos</small></span><strong className="gerente-best-total">{formatoMoneda(plato.ingresos).replace('.00', '')}</strong></li>)}</ol>}
  </section>
}
