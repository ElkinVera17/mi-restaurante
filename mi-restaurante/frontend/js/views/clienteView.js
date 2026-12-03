const $ = id => document.getElementById(id);

// Renderiza las tarjetas de los platos
export function renderizarPlatos(platos, onAgregar) {
  const contenedor = $('grilla-platos');
  contenedor.innerHTML = '';

  platos.forEach(plato => {
    const col = document.createElement('div');
    col.className = 'col-12 col-md-6 col-lg-4';

    col.innerHTML = `
      <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
        <div class="position-relative">
          <img src="${plato.imagen}" class="card-img-top object-fit-cover" style="height: 200px;" alt="${plato.nombre}">
          <span class="position-absolute top-0 start-0 bg-warning text-dark px-3 py-1 m-3 rounded-pill fw-bold small">Más pedido</span>
        </div>
        <div class="card-body d-flex flex-column p-4">
          <small class="text-success fw-bold mb-1">${plato.categoria.toUpperCase()}</small>
          <h5 class="card-title fw-bold text-dark mb-2">${plato.nombre}</h5>
          <p class="card-text text-muted small flex-grow-1">${plato.descripcion}</p>
          <div class="d-flex justify-content-between align-items-center mt-3">
            <span class="fs-4 fw-bold text-dark">$${plato.precio.toFixed(2)}</span>
            <button class="btn btn-danger rounded-3 px-3 fw-bold btn-agregar" data-id="${plato.id}">
              <i class="bi bi-plus-lg"></i> Agregar
            </button>
          </div>
        </div>
      </div>
    `;

    col.querySelector('.btn-agregar').addEventListener('click', () => onAgregar(plato.id));
    contenedor.appendChild(col);
  });
}

// Renderiza los items dentro del modal del carrito
export function renderizarCarrito(carrito) {
  const contenedor = $('lista-carrito');
  contenedor.innerHTML = '';

  if (carrito.length === 0) {
    contenedor.innerHTML = '<p class="text-muted text-center py-4">Tu carrito está vacío.</p>';
    actualizarTotales(0, 0, 0);
    return;
  }

  let subtotal = 0;

  carrito.forEach(item => {
    const itemTotal = item.precio * item.cantidad;
    subtotal += itemTotal;

    const div = document.createElement('div');
    div.className = 'd-flex align-items-center justify-content-between border-bottom pb-3 mb-3';
    div.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <img src="${item.imagen}" class="rounded object-fit-cover" style="width: 60px; height: 60px;" alt="${item.nombre}">
        <div>
          <h6 class="mb-0 fw-bold">${item.nombre}</h6>
          <small class="text-muted">${item.categoria}</small>
          <div><a href="#" class="text-success small text-decoration-none">Agregar nota</a></div>
        </div>
      </div>
      <div class="d-flex align-items-center gap-3">
        <div class="input-group input-group-sm" style="width: 100px;">
          <button class="btn btn-outline-secondary btn-restar" data-id="${item.id}">-</button>
          <input type="text" class="form-control text-center bg-white" value="${item.cantidad}" readonly>
          <button class="btn btn-outline-secondary btn-sumar" data-id="${item.id}">+</button>
        </div>
        <span class="fw-bold" style="width: 70px; text-align: right;">$${itemTotal.toFixed(2)}</span>
      </div>
    `;

    div.querySelector('.btn-sumar').addEventListener('click', () => { item.cantidad++; renderizarCarrito(carrito); actualizarContador(carrito); });
    div.querySelector('.btn-restar').addEventListener('click', () => {
      if (item.cantidad > 1) { item.cantidad--; renderizarCarrito(carrito); actualizarContador(carrito); }
    });

    contenedor.appendChild(div);
  });

  const impuestos = subtotal * 0.08;
  actualizarTotales(subtotal, impuestos, subtotal + impuestos);
}

function actualizarTotales(subtotal, impuestos, total) {
  $('res-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  $('res-impuestos').textContent = `$${impuestos.toFixed(2)}`;
  $('res-total').textContent = `$${total.toFixed(2)}`;
}

export function actualizarContador(carrito) {
  const count = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
  $('cart-count').textContent = count;
  $('cart-total').textContent = `$${total.toFixed(2)}`;
}
