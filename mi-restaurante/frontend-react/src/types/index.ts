// Plato tal como lo devuelve GET /api/menu
export interface Plato {
  id: number
  nombre: string
  descripcion: string
  precio: number
  categoria: string
  imagen: string
  disponible: boolean
  stock: number
}

// Plato dentro del carrito, con cantidad y nota opcional
export interface ItemCarrito extends Plato {
  cantidad: number
  nota: string
}

export type Modalidad = 'mesa' | 'llevar'
export type EstadoPedido = 'Pendiente' | 'En preparación' | 'Listo' | 'Entregado'
export type EstadoMesa = 'Libre' | 'Reservada' | 'Ocupada'

export interface Mesa {
  id: number
  capacidad: number
  estado: EstadoMesa
  reserva: { fecha: string; hora: string } | null
}

// Respuesta cruda de la función solicitar
export interface RespuestaHttp {
  metodo: string
  url: string
  estado: number
  texto: string
}

export interface MenuRespuesta {
  estado: string
  platos: Plato[]
}

// Cuerpo que espera POST /api/pedidos
export interface PedidoPayload {
  modalidad: Modalidad
  mesa: number | null
  items: Array<{ id: number; cantidad: number; nota: string }>
}

// Pedido calculado por el backend
export interface Pedido {
  id: number
  mesa: number | null
  modalidad: Modalidad
  items: ItemCarrito[]
  subtotal: number
  impuestos: number
  total: number
  estado: EstadoPedido
  fecha: string
}

export interface PedidoRespuesta {
  estado: string
  pedido: Pedido
}

export interface ErrorRespuesta {
  estado: string
  mensaje: string
}

export interface IndicadoresDia { ventas: number; pedidos: number; activos: number; ticketPromedio: number }
export interface IndicadoresGerenciales { hoy: IndicadoresDia; ayer: IndicadoresDia }
export interface VentaDiaria { fecha: string; ventas: number }
export interface PlatoMasVendido { id: number; nombre: string; imagen: string; unidades: number; ingresos: number }
export interface ResumenGerencial {
  estado: string
  indicadores: IndicadoresGerenciales
  ventasPorDia: VentaDiaria[]
  masVendidos: PlatoMasVendido[]
  pedidosRecientes: Pedido[]
}
