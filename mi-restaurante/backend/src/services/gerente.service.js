const pedidosRepo = require('../data/pedido.repository');
const demoRepo = require('../data/demo.repository');

function fechaClave(fecha) {
  const date = new Date(fecha);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function obtenerResumen(ahora = new Date()) {
  const hoy = new Date(ahora);
  hoy.setHours(0, 0, 0, 0);
  const ayer = new Date(hoy);
  ayer.setDate(ayer.getDate() - 1);
  const fechaHoy = fechaClave(hoy);
  const fechaAyer = fechaClave(ayer);
  const ventasInicio = new Date(hoy);
  ventasInicio.setDate(ventasInicio.getDate() - 6);
  const pedidos = [...demoRepo.listar(), ...pedidosRepo.listarTodos()];
  const pedidosHoy = pedidos.filter(pedido => fechaClave(pedido.fecha) === fechaHoy);
  const pedidosAyer = pedidos.filter(pedido => fechaClave(pedido.fecha) === fechaAyer);
  const sumar = lista => lista.reduce((total, pedido) => total + pedido.total, 0);
  const dias = Array.from({ length: 7 }, (_, indice) => {
    const fecha = new Date(ventasInicio);
    fecha.setDate(ventasInicio.getDate() + indice);
    const clave = fechaClave(fecha);
    const delDia = pedidos.filter(pedido => fechaClave(pedido.fecha) === clave);
    return { fecha: clave, ventas: sumar(delDia) };
  });
  const platos = new Map();
  pedidosHoy.forEach(pedido => pedido.items.forEach(item => {
    const actual = platos.get(item.id) || { id: item.id, nombre: item.nombre, imagen: item.imagen, unidades: 0, ingresos: 0 };
    actual.unidades += item.cantidad;
    actual.ingresos += item.precio * item.cantidad;
    platos.set(item.id, actual);
  }));
  const recientes = pedidos.slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 4);
  const ventasHoy = sumar(pedidosHoy);
  return {
    estado: 'ok',
    indicadores: {
      hoy: { ventas: ventasHoy, pedidos: pedidosHoy.length, activos: pedidosHoy.filter(pedido => pedido.estado !== 'Entregado').length, ticketPromedio: pedidosHoy.length ? ventasHoy / pedidosHoy.length : 0 },
      ayer: { ventas: sumar(pedidosAyer), pedidos: pedidosAyer.length, activos: pedidosAyer.filter(pedido => pedido.estado !== 'Entregado').length, ticketPromedio: pedidosAyer.length ? sumar(pedidosAyer) / pedidosAyer.length : 0 },
    },
    ventasPorDia: dias,
    masVendidos: [...platos.values()].sort((a, b) => b.unidades - a.unidades).slice(0, 4),
    pedidosRecientes: recientes,
  };
}

module.exports = { obtenerResumen };
