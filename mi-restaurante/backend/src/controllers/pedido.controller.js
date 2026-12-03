const servicio = require('../services/pedido.service');

function crear(req, res) {
  try {
    const pedido = servicio.procesarPedido(req.body);
    return res.status(201).json({ estado: 'ok', pedido });
  } catch (error) {
    return res.status(400).json({ estado: 'error', mensaje: error.message });
  }
}

function listar(req, res) {
  return res.json({ estado: 'ok', pedidos: servicio.listarActivos() });
}

function actualizarEstado(req, res) {
  const { estado } = req.body || {};
  const permitidos = ['Pendiente', 'En preparaci\u00f3n', 'Listo', 'Entregado'];
  if (!permitidos.includes(estado)) return res.status(400).json({ estado: 'error', mensaje: 'Estado de pedido invalido.' });
  const pedido = servicio.actualizarEstado(req.params.id, estado);
  if (!pedido) return res.status(404).json({ estado: 'error', mensaje: 'No existe un pedido con ese ID.' });
  return res.json({ estado: 'ok', pedido });
}

module.exports = { crear, listar, actualizarEstado };
