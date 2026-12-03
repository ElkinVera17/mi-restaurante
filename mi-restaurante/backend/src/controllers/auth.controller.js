const usuarios = require('../data/usuarios.repository');

function login(req, res) {
  const { correo, password } = req.body || {};
  if (typeof correo !== 'string' || !correo.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({ estado: 'error', mensaje: 'Correo y contraseña son obligatorios.' });
  }
  const usuario = usuarios.autenticar(correo.trim(), password);
  if (!usuario) return res.status(401).json({ estado: 'error', mensaje: 'Correo o contraseña incorrectos.' });
  return res.json({ estado: 'ok', usuario: { nombre: usuario.nombre, rol: usuario.rol, correo: usuario.correo } });
}

module.exports = { login };
