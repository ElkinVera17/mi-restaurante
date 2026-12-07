const mesaRepo = require('../data/mesa.repository');

function listar() { return mesaRepo.listar(); }

function actualizar(id, estado, reserva) {
  const mesa = mesaRepo.buscarPorId(id);
  if (!mesa) return { status: 404, error: 'No existe una mesa con ese ID.' };
  if (!['Libre', 'Reservada', 'Ocupada'].includes(estado)) return { status: 400, error: 'Estado de mesa inválido.' };
  if (estado === 'Reservada' && (!reserva || !reserva.fecha || !reserva.hora)) {
    return { status: 400, error: 'La fecha y la hora son obligatorias para reservar.' };
  }
  mesa.estado = estado;
  mesa.reserva = estado === 'Reservada' ? { fecha: reserva.fecha, hora: reserva.hora } : null;
  return { mesa };
}

function marcarOcupada(id) {
  const mesa = mesaRepo.buscarPorId(id);
  if (mesa) { mesa.estado = 'Ocupada'; mesa.reserva = null; }
}

function marcarLibre(id) {
  const mesa = mesaRepo.buscarPorId(id);
  if (mesa) { mesa.estado = 'Libre'; mesa.reserva = null; }
}

module.exports = { listar, actualizar, marcarOcupada, marcarLibre };
