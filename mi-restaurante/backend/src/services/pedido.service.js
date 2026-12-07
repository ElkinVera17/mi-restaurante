const menuRepo = require('../data/menu.repository');
const pedidoRepo = require('../data/pedido.repository');
const mesaService = require('./mesa.service');
const FLUJO_ESTADOS = ['Pendiente', 'En preparación', 'Listo', 'Entregado'];

function calcularTotal(items) {
  let subtotal = 0;
  const platosValidados = [];
  for (const item of items) {
    const plato = menuRepo.buscarPorId(item.id);
    if (!Number.isInteger(item.cantidad) || item.cantidad < 1) throw new Error('La cantidad debe ser un entero mayor a 0.');
    if (!plato || !plato.disponible || plato.stock < item.cantidad) throw new Error(`El plato con ID ${item.id} no esta disponible en esa cantidad.`);
    subtotal += plato.precio * item.cantidad;
    platosValidados.push({ ...plato, cantidad: item.cantidad, nota: item.nota || '' });
  }
  const impuestos = subtotal * 0.08;
  return { items: platosValidados, subtotal, impuestos, total: subtotal + impuestos };
}

function procesarPedido(datos) {
  const { items, modalidad, mesa } = datos || {};
  if (!Array.isArray(items) || items.length === 0) throw new Error('El carrito esta vacio.');
  if (!['mesa', 'llevar'].includes(modalidad)) throw new Error('La modalidad del pedido no es valida.');
  const resumen = calcularTotal(items);
  const pedido = pedidoRepo.crear({
    id: Date.now(),
    mesa: modalidad === 'mesa' ? mesa : null,
    modalidad,
    ...resumen,
    estado: 'Pendiente',
    fecha: new Date().toISOString(),
  });
  if (pedido.mesa) mesaService.marcarOcupada(pedido.mesa);
  return pedido;
}

function listarActivos() { return pedidoRepo.listarActivos(); }
function listarTodos() { return pedidoRepo.listarTodos(); }
function avanzarEstado(id, estado) {
  const pedidoActual = pedidoRepo.buscarPorId(id);
  if (!pedidoActual) return { status: 404, error: 'No existe un pedido con ese ID.' };
  const posicion = FLUJO_ESTADOS.indexOf(pedidoActual.estado);
  if (posicion < 0 || FLUJO_ESTADOS[posicion + 1] !== estado) {
    return { status: 400, error: 'El pedido solo puede avanzar a la siguiente fase permitida.' };
  }
  const pedido = pedidoRepo.actualizarEstado(id, estado);
  if (estado === 'Entregado' && pedido.mesa && !pedidoRepo.listarActivos().some(otro => otro.mesa === pedido.mesa)) {
    mesaService.marcarLibre(pedido.mesa);
  }
  return { pedido };
}

module.exports = { procesarPedido, listarActivos, listarTodos, avanzarEstado };
