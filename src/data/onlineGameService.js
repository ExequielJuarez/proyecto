// Juegos online (HTML5) que se juegan dentro del sitio en un iframe.
// La lista se genera con: npm run online:importar -- <cantidad>
const fs = require('fs');
const path = require('path');
const { COLECCIONES, MENU } = require('./colecciones');

const archivo = path.join(__dirname, 'onlineGames.json');
const CATEGORIAS = ['Acción', 'Arcade', 'Aventura', 'Carreras', 'Puzzle', 'Deportes', '3D', 'Multijugador', 'Casual'];
const ICONOS = { 'Acción': 'fa-crosshairs', 'Arcade': 'fa-ghost', 'Aventura': 'fa-map', 'Carreras': 'fa-flag-checkered', 'Puzzle': 'fa-puzzle-piece', 'Deportes': 'fa-futbol', '3D': 'fa-cube', 'Multijugador': 'fa-users', 'Casual': 'fa-face-smile' };
// Categoría del juego → su página de colección (para enlaces internos)
const COLECCION_DE_CATEGORIA = { 'Acción': 'juegos-de-accion', 'Arcade': 'juegos-arcade', 'Aventura': 'juegos-de-aventura', 'Carreras': 'juegos-de-carreras', 'Puzzle': 'juegos-de-puzzle', 'Deportes': 'juegos-de-deportes', '3D': 'juegos-3d', 'Multijugador': 'juegos-multijugador' };

const RELLENO = new Set(['juego', 'juegos', 'de', 'del', 'la', 'el', 'los', 'las', 'online', 'gratis', 'para', 'jugar', 'y', 'en']);
const normalizar = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Se relee el archivo solo si cambió; las colecciones se calculan una vez por versión
let cache = null;
let cacheMtime = 0;
const leer = () => {
  if (!fs.existsSync(archivo)) return { juegos: [], porColeccion: {} };
  const mtime = fs.statSync(archivo).mtimeMs;
  if (!cache || mtime !== cacheMtime) {
    const juegos = JSON.parse(fs.readFileSync(archivo, 'utf-8'));
    const porColeccion = {};
    for (const c of COLECCIONES) porColeccion[c.slug] = juegos.filter(c.match);
    // Texto de búsqueda de cada juego: título, etiquetas (en inglés) y sus categorías en español
    const busqueda = new Map(juegos.map((g) => [g.slug, normalizar([
      g.titulo, g.categoria, g.tags.join(' '),
      ...COLECCIONES.filter((c) => porColeccion[c.slug].includes(g)).map((c) => `${c.nombre} ${c.h1}`),
    ].join(' '))]));
    cache = { juegos, porColeccion, busqueda };
    cacheMtime = mtime;
  }
  return cache;
};

const resumen = (c) => ({ slug: c.slug, nombre: c.nombre, icono: c.icono, h1: c.h1, cantidad: leer().porColeccion[c.slug].length });

module.exports = {
  CATEGORIAS,
  ICONOS,
  getAll: () => leer().juegos,
  getBySlug: (slug) => leer().juegos.find((g) => g.slug === slug) || null,

  buscar(q) {
    const palabras = normalizar(q).split(/\s+/).filter(Boolean);
    if (!palabras.length) return leer().juegos;
    const { juegos, busqueda } = leer();
    // Se ignoran palabras de relleno ("juegos de futbol" → "futbol")
    const utiles = palabras.filter((p) => !RELLENO.has(p));
    const buscadas = utiles.length ? utiles : palabras;
    return juegos.filter((g) => buscadas.every((p) => busqueda.get(g.slug).includes(p)));
  },

  // Colecciones con al menos 6 juegos (las demás no se muestran)
  colecciones: () => COLECCIONES.map(resumen).filter((c) => c.cantidad >= 6),
  menu: () => MENU.map((s) => COLECCIONES.find((c) => c.slug === s)).filter(Boolean).map(resumen),
  getColeccion: (slug) => COLECCIONES.find((c) => c.slug === slug) || null,
  juegosDeColeccion: (slug) => leer().porColeccion[slug] || [],

  // Colecciones a las que pertenece un juego (para enlazarlas desde su página)
  coleccionesDeJuego: (juego) => COLECCIONES.filter((c) => c.match(juego)).map(resumen),
  coleccionPrincipal: (juego) => COLECCIONES.find((c) => c.slug === COLECCION_DE_CATEGORIA[juego.categoria]) || null,

  relacionados(juego, cantidad = 12) {
    const otros = leer().juegos.filter((g) => g.slug !== juego.slug);
    const misma = otros.filter((g) => g.categoria === juego.categoria);
    return [...misma, ...otros.filter((g) => g.categoria !== juego.categoria)].slice(0, cantidad);
  },
};
