import { obtenerPedidos } from '../../api/mesero'
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import type { Pedido } from '../../types'
import PanelLayout from '../panel/PanelLayout'

export default function MeseroLayout({ onLogout }: { onLogout: () => void }) {
  const [pedidos, setPedidos] = useState<Pedido[]>([])

  useEffect(() => {
    let activo = true
    const cargar = () => obtenerPedidos().then(datos => { if (activo) setPedidos(datos) }).catch(() => undefined)
    void cargar()
    const timer = window.setInterval(cargar, 5000)
    return () => { activo = false; window.clearInterval(timer) }
  }, [])

  const activos = pedidos.filter(pedido => pedido.estado !== 'Entregado').length

  return <PanelLayout titulo="Mesero" usuario={{ nombre: 'Mesero', iniciales: 'ME' }} onLogout={onLogout} items={[{ label: 'Órdenes', to: '/mesero', icon: 'bi-receipt', count: activos }, { label: 'Mesas y reservas', to: '/mesero/mesas', icon: 'bi-table' }]}><Outlet /></PanelLayout>
}
