import type { EstadoPedido } from '../../types'

export default function EstadoPedidoBadge({ estado }: { estado: EstadoPedido }) {
  const clase = estado === 'Pendiente' ? 'pending' : estado === 'En preparación' ? 'preparing' : estado === 'Listo' ? 'ready' : 'done'
  return <span className={`mesero-status status-${clase}`}>{estado}</span>
}
