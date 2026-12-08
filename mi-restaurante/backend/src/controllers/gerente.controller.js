const servicio = require('../services/gerente.service');

function resumen(req, res) {
  try {
    return res.json(servicio.obtenerResumen());
  } catch (error) {
    return res.status(500).json({ estado: 'error', mensaje: error instanceof Error ? error.message : 'No se pudo generar el resumen.' });
  }
}

module.exports = { resumen };
