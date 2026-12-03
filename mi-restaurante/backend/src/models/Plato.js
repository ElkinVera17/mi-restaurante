class Plato {
  constructor(id, nombre, descripcion, precio, categoria, imagen, disponible = true, stock = 10) {
    this.id = id;
    this.nombre = nombre;
    this.descripcion = descripcion;
    this.precio = precio;
    this.categoria = categoria;
    this.imagen = imagen;
    this.disponible = disponible;
    this.stock = stock;
  }
}
module.exports = Plato;
