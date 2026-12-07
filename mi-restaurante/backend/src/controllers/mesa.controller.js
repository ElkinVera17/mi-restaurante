const servicio = require('../services/mesa.service');

function listar(req, res) {
  return res.json({ estado: 'ok', mesas: servicio.listar() });
}

function actualizar(req, res) {
  const { estado, reserva } = req.body || {};
  const resultado = servicio.actualizar(req.params.id, estado, reserva);
  if (resultado.error) return res.status(resultado.status).json({ estado: 'error', mensaje: resultado.error });
  return res.json({ estado: 'ok', mesa: resultado.mesa });
}

module.exports = { listar, actualizar };
