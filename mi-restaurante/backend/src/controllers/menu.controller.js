const servicio = require('../services/menu.service');

function listar(req, res) {
  res.json({ estado: 'ok', platos: servicio.listarMenu() });
}
function crear(req, res) {
  const { nombre, descripcion, precio, categoria, imagen, stock } = req.body || {};
  if (!nombre?.trim() || !descripcion?.trim() || !categoria?.trim() || !imagen?.trim() || !Number.isFinite(precio) || precio <= 0 || !Number.isInteger(stock) || stock < 0) {
    return res.status(400).json({ estado: 'error', mensaje: 'Datos del plato inválidos.' });
  }
  return res.status(201).json({ estado: 'ok', plato: servicio.crearPlato({ nombre: nombre.trim(), descripcion: descripcion.trim(), precio, categoria: categoria.trim(), imagen: imagen.trim(), stock }) });
}
function actualizarStock(req, res) {
  const { stock } = req.body || {};
  if (!Number.isInteger(stock) || stock < 0) return res.status(400).json({ estado: 'error', mensaje: 'El stock debe ser un entero igual o mayor que cero.' });
  const plato = servicio.actualizarStock(req.params.id, stock);
  if (!plato) return res.status(404).json({ estado: 'error', mensaje: 'No existe un plato con ese ID.' });
  return res.json({ estado: 'ok', plato });
}
module.exports = { listar, crear, actualizarStock };
