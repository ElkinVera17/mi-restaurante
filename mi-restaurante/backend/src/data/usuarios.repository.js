const Usuario = require('../models/Usuario');

const usuarios = [
  new Usuario('cliente@brisa.com', '123', 'cliente', 'Cliente Demo'),
  new Usuario('cocina@brisa.com', '123', 'cocina', 'Chef Principal'),
  new Usuario('mesero@brisa.com', '123', 'mesero', 'Mesero Demo'),
  new Usuario('gerente@brisa.com', '123', 'gerente', 'Gerente'),
];

function autenticar(correo, password) {
  return usuarios.find(usuario => usuario.correo.toLowerCase() === correo.toLowerCase() && usuario.password === password) || null;
}

module.exports = { autenticar };
