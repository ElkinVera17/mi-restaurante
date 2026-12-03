import { solicitar } from './api/httpClient.js';
import { renderizarPlatos, renderizarCarrito, actualizarContador } from './views/clienteView.js';

// Estado global del cliente
let carrito = [];
let platosGlobal = [];

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Cargar el menú desde el backend
  const info = await solicitar({ servidor: 'node', metodo: 'GET', ruta: '/api/menu' });
  if (info.estado === 200) {
    const data = JSON.parse(info.texto);
    platosGlobal = data.platos;
    renderizarPlatos(platosGlobal, agregarAlCarrito);
  }

  // 2. Lógica del Carrito
  document.getElementById('btnCarrito').addEventListener('click', () => {
    renderizarCarrito(carrito);
    new bootstrap.Modal(document.getElementById('modalCarrito')).show();
  });

  // 3. Confirmar Pedido
  document.getElementById('btn-confirmar-pedido').addEventListener('click', async () => {
    if (carrito.length === 0) return alert('El carrito está vacío');

    // Simulamos la mesa 5
    const payload = {
      modalidad: 'mesa',
      mesa: 5,
      items: carrito.map(c => ({ id: c.id, cantidad: c.cantidad, nota: c.nota || '' }))
    };

    const info = await solicitar({
      servidor: 'node',
      metodo: 'POST',
      ruta: '/api/pedidos',
      datos: payload
    });

    if (info.estado === 201) {
      alert('¡Pedido confirmado! La cocina lo está preparando.');
      carrito = [];
      actualizarContador(carrito);
      bootstrap.Modal.getInstance(document.getElementById('modalCarrito')).hide();
    } else {
      const error = JSON.parse(info.texto);
      alert(`Error: ${error.mensaje}`);
    }
  });
});

// Callback para agregar desde la vista
function agregarAlCarrito(idPlato) {
  const plato = platosGlobal.find(p => p.id === idPlato);
  const existente = carrito.find(c => c.id === idPlato);

  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ ...plato, cantidad: 1, nota: '' });
  }
  actualizarContador(carrito);
}
