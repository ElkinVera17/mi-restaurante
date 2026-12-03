const menuRepo = require('../data/menu.repository');

function listarMenu() {
  return menuRepo.listarTodos();
}

function crearPlato(datos) { return menuRepo.crear(datos); }
function actualizarStock(id, stock) { return menuRepo.actualizarStock(id, stock); }

module.exports = { listarMenu, crearPlato, actualizarStock };
