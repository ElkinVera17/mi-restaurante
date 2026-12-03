class Usuario {
  constructor(correo, password, rol, nombre) {
    this.correo = correo;
    this.password = password;
    this.rol = rol;
    this.nombre = nombre;
  }
}

module.exports = Usuario;
