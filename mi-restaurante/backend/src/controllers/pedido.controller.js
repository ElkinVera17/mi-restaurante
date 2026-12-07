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
  const incluirFinalizados = req.query.incluirFinalizados === 'true';
  return res.json({ estado: 'ok', pedidos: incluirFinalizados ? servicio.listarTodos() : servicio.listarActivos() });
}

function actualizarEstado(req, res) {
  const { estado } = req.body || {};
  const resultado = servicio.avanzarEstado(req.params.id, estado);
  if (resultado.error) return res.status(resultado.status).json({ estado: 'error', mensaje: resultado.error });
  const pedido = resultado.pedido;
  if (!pedido) return res.status(404).json({ estado: 'error', mensaje: 'No existe un pedido con ese ID.' });
  return res.json({ estado: 'ok', pedido });
}

module.exports = { crear, listar, actualizarEstado };
