const express = require('express');
const path = require('node:path');
const menuRoutes = require('./routes/menu.routes');
const pedidoRoutes = require('./routes/pedido.routes');
const authRoutes = require('./routes/auth.routes');
const mesaRoutes = require('./routes/mesa.routes');
const gerenteRoutes = require('./routes/gerente.routes');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../frontend')));

app.use('/api/menu', menuRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/mesas', mesaRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/gerente', gerenteRoutes);

// 404 para rutas de API
app.use('/api', (req, res) => {
  res.status(404).json({ estado: 'error', mensaje: 'Ruta no encontrada.' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ estado: 'error', mensaje: 'El cuerpo de la solicitud no es JSON válido.' });
  }
  console.error(err);
  res.status(500).json({ estado: 'error', mensaje: 'Error interno del servidor.' });
});

module.exports = app;
