const fs = require('fs');
const path = require('path');

const productsFilePath = path.join(__dirname, 'Products.json');

const CATEGORIAS = ['Acción', 'Aventura', 'Carreras', 'Deportes', 'Estrategia', 'Lucha', 'Mundo abierto', 'Plataformas', 'Rol', 'Shooter', 'Terror'];
const PLATAFORMAS = { windows: 'Windows', android: 'Android' };

const leer = () => JSON.parse(fs.readFileSync(productsFilePath, 'utf-8'));
const guardar = (lista) => fs.writeFileSync(productsFilePath, JSON.stringify(lista, null, 2) + '\n');

// Sin tildes ni mayúsculas, para que "accion" encuentre "Acción"
const normalizar = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const productService = {
  CATEGORIAS,
  PLATAFORMAS,
  normalizar,

  // Los más nuevos primero
  getAll() {
    return leer().sort((a, b) => new Date(b.creado) - new Date(a.creado));
  },

  getOne(id) {
    return leer().find((j) => j.id == id) || null;
  },

  destacados() {
    const todos = this.getAll();
    const d = todos.filter((j) => j.destacado);
    return d.length ? d : todos.slice(0, 4);
  },

  buscar({ q = '', categoria = '', plataforma = '' } = {}) {
    const texto = normalizar(q);
    return this.getAll().filter((j) => {
      if (plataforma && j.plataforma !== plataforma) return false;
      if (categoria && normalizar(j.categoria) !== normalizar(categoria)) return false;
      if (texto) {
        const enTexto = normalizar(`${j.nombre} ${j.categoria} ${j.desarrollador} ${j.descripcion}`);
        return texto.split(/\s+/).every((p) => enTexto.includes(p));
      }
      return true;
    });
  },

  relacionados(juego, cantidad = 6) {
    const otros = this.getAll().filter((j) => j.id !== juego.id);
    const misma = otros.filter((j) => j.categoria === juego.categoria);
    return [...misma, ...otros.filter((j) => j.categoria !== juego.categoria)].slice(0, cantidad);
  },

  // Cuántos juegos hay por categoría (para los chips del inicio)
  conteoCategorias() {
    const conteo = {};
    for (const j of leer()) conteo[j.categoria] = (conteo[j.categoria] || 0) + 1;
    return CATEGORIAS.filter((c) => conteo[c]).map((c) => ({ nombre: c, cantidad: conteo[c] }));
  },

  create(datos) {
    const lista = leer();
    const id = lista.reduce((max, j) => Math.max(max, j.id), 0) + 1;
    const juego = { id, ...datos, creado: new Date().toISOString() };
    lista.push(juego);
    guardar(lista);
    return juego;
  },

  update(id, datos) {
    const lista = leer();
    const i = lista.findIndex((j) => j.id == id);
    if (i === -1) return null;
    lista[i] = { ...lista[i], ...datos, id: lista[i].id, creado: lista[i].creado };
    guardar(lista);
    return lista[i];
  },

  delete(id) {
    const lista = leer();
    const juego = lista.find((j) => j.id == id);
    if (!juego) return null;
    guardar(lista.filter((j) => j.id != id));
    return juego;
  },
};

module.exports = productService;
