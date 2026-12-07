const capacidades = [2, 4, 4, 6, 2, 4, 6, 4];

class MesaRepository {
  constructor() {
    this.mesas = capacidades.map((capacidad, index) => ({
      id: index + 1,
      capacidad,
      estado: index === 1 || index === 4 ? 'Ocupada' : index === 2 || index === 6 ? 'Reservada' : 'Libre',
      reserva: index === 2 ? { fecha: '2026-12-07', hora: '19:30' } : index === 6 ? { fecha: '2026-12-08', hora: '20:00' } : null,
    }));
  }

  listar() { return this.mesas; }
  buscarPorId(id) { return this.mesas.find(mesa => String(mesa.id) === String(id)); }
}

module.exports = new MesaRepository();
