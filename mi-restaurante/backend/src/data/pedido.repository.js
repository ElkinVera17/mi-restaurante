const Pedido = require('../models/Pedido');

class PedidoRepository {
  constructor() {
    this.pedidos = [];
  }

  crear(datos) {
    const pedido = new Pedido(datos);
    this.pedidos.push(pedido);
    return pedido;
  }

  listarActivos() {
    return this.pedidos.filter(pedido => pedido.estado !== 'Entregado');
  }

  listarTodos() {
    return [...this.pedidos];
  }

  buscarPorId(id) {
    return this.pedidos.find(pedido => String(pedido.id) === String(id));
  }

  actualizarEstado(id, estado) {
    const pedido = this.buscarPorId(id);
    if (!pedido) return null;
    pedido.estado = estado;
    return pedido;
  }
}

module.exports = new PedidoRepository();
