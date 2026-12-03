const Plato = require('../models/Plato');

class MenuRepository {
  constructor() {
    this.platos = [
      new Plato(1, 'Ceviche Brisa', 'Pesca fresca, leche de tigre cítrica, camote y maíz.', 16.50, 'Mariscos', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'),
      new Plato(2, 'Arroz del Pacífico', 'Arroz meloso, camarones, calamar y alioli de cilantro.', 18.90, 'Platos Fuertes', 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=500&q=80'),
      new Plato(3, 'Tacos de camarón', 'Tres tacos, piña asada, repollo y salsa de aguacate.', 14.50, 'Mariscos', 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=500&q=80')
    ];
    this.siguienteId = 4;
  }
  listarDisponibles() { return this.platos.filter(p => p.disponible && p.stock > 0); }
  listarTodos() { return this.platos; }
  buscarPorId(id) { return this.platos.find(p => p.id === id); }
  crear(datos) {
    const plato = new Plato(this.siguienteId++, datos.nombre, datos.descripcion, datos.precio, datos.categoria, datos.imagen, datos.stock > 0, datos.stock);
    this.platos.push(plato);
    return plato;
  }
  actualizarStock(id, nuevoStock) {
    const plato = this.buscarPorId(Number(id));
    if (!plato) return null;
    plato.stock = nuevoStock;
    plato.disponible = nuevoStock > 0;
    return plato;
  }
}
module.exports = new MenuRepository();
