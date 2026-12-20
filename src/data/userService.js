// Usuarios guardados en src/data/users.json (no se sube a git).
// Las contraseñas se guardan encriptadas con bcrypt, nunca en texto plano.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Hash real de una clave que no existe: compara contra algo válido cuando el email no existe
const HASH_FALSO = bcrypt.hashSync("cuenta-inexistente", 10);

const usersFilePath = path.join(__dirname, 'users.json');

const leer = () => {
  if (!fs.existsSync(usersFilePath)) return [];
  return JSON.parse(fs.readFileSync(usersFilePath, 'utf-8'));
};
const guardar = (lista) => fs.writeFileSync(usersFilePath, JSON.stringify(lista, null, 2) + '\n');

// Lo que se guarda en la sesión: nunca la contraseña
const publico = (u) => u && { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, creado: u.creado };

const userService = {
  publico,

  getAll() {
    return leer().map(publico);
  },

  buscarPorId(id) {
    return leer().find((u) => u.id == id) || null;
  },

  buscarPorEmail(email) {
    const e = String(email || '').trim().toLowerCase();
    return leer().find((u) => u.email === e) || null;
  },

  async crear({ nombre, email, password, rol = 'usuario' }) {
    const lista = leer();
    const usuario = {
      id: lista.reduce((max, u) => Math.max(max, u.id), 0) + 1,
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 10),
      rol,
      creado: new Date().toISOString(),
    };
    lista.push(usuario);
    guardar(lista);
    return usuario;
  },

  // Devuelve el usuario si email y contraseña coinciden; si no, null
  async verificar(email, password) {
    const usuario = this.buscarPorEmail(email);
    // Aunque el email no exista se compara igual, así la respuesta tarda lo mismo
    const hash = usuario ? usuario.password : HASH_FALSO;
    const ok = await bcrypt.compare(String(password || ''), hash);
    return ok && usuario ? usuario : null;
  },

  actualizar(id, datos) {
    const lista = leer();
    const i = lista.findIndex((u) => u.id == id);
    if (i === -1) return null;
    lista[i] = { ...lista[i], ...datos, id: lista[i].id };
    guardar(lista);
    return lista[i];
  },

  async cambiarPassword(id, nueva) {
    return this.actualizar(id, { password: await bcrypt.hash(nueva, 10) });
  },

  // Crea la cuenta de administrador indicada en .env si todavía no existe
  async asegurarAdmin() {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
      if (!leer().some((u) => u.rol === 'admin')) {
        console.warn('⚠️  No hay administrador: completá ADMIN_EMAIL y ADMIN_PASSWORD en el archivo .env');
      }
      return;
    }
    const existente = this.buscarPorEmail(email);
    if (!existente) {
      await this.crear({ nombre: process.env.ADMIN_NOMBRE || 'Admin', email, password, rol: 'admin' });
      console.log(`Administrador creado: ${email}`);
    } else if (existente.rol !== 'admin') {
      this.actualizar(existente.id, { rol: 'admin' });
    }
  },
};

module.exports = userService;
