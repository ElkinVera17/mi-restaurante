// Historial sintético para la vista gerencial. Se puede quitar fácilmente eliminando este repositorio.
const menuRepo = require('./menu.repository');

function fechaLocalISO(fecha) {
  const copia = new Date(fecha);
  copia.setMinutes(copia.getMinutes() - copia.getTimezoneOffset());
  return copia.toISOString();
}

const plantillas = [
  [[1, 3], [2, 2]], [[1, 2], [3, 3]], [[2, 4], [1, 1]],
  [[1, 4], [2, 3]], [[2, 2], [3, 4]], [[1, 5], [2, 3]], [[1, 4], [2, 3], [3, 2]],
];

const pedidos = plantillas.flatMap((platosDelDia, indiceDia) => {
  const fechaBase = new Date();
  fechaBase.setDate(fechaBase.getDate() - (6 - indiceDia));
  return platosDelDia.map(([platoId, cantidad], indicePedido) => {
    const plato = menuRepo.buscarPorId(platoId);
    const fecha = new Date(fechaBase);
    fecha.setHours(11 + indicePedido * 3, 15 + indiceDia, 0, 0);
    const subtotal = plato.precio * cantidad;
    const impuestos = subtotal * 0.08;
    return {
      id: 900000 + indiceDia * 10 + indicePedido,
      mesa: indicePedido === 0 ? (indiceDia % 8) + 1 : null,
      modalidad: indicePedido === 0 ? 'mesa' : 'llevar',
      items: [{ ...plato, cantidad, nota: '' }],
      subtotal, impuestos, total: subtotal + impuestos,
      estado: 'Entregado',
      fecha: fechaLocalISO(fecha),
      demostracion: true,
    };
  });
});

module.exports = { listar: () => pedidos };
