import type { ReactNode } from 'react'

interface TarjetaIndicadorProps { titulo: string; valor: string; icono: string; detalle: ReactNode; cargando: boolean; vacio: boolean }

export default function TarjetaIndicador({ titulo, valor, icono, detalle, cargando, vacio }: TarjetaIndicadorProps) {
  return <article className="gerente-metric-card"><div className="gerente-metric-icon"><i className={`bi ${icono}`} /></div><div className="gerente-metric-copy"><span>{titulo}</span>{cargando ? <span className="spinner-border spinner-border-sm mt-2" role="status" aria-label="Cargando" /> : vacio ? <strong className="gerente-metric-value">—</strong> : <><strong className="gerente-metric-value">{valor}</strong><small>{detalle}</small></>}</div></article>
}
