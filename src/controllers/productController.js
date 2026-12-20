const productService = require('../data/productService');
const onlineGameService = require('../data/onlineGameService');

const productController = {
  index: (req, res) => {
    const todos = productService.getAll();
    res.render('products/home', {
      titulo: 'Descargá tus juegos favoritos',
      destacados: productService.destacados(),
      recientes: todos.slice(0, 8),
      windows: todos.filter((j) => j.plataforma === 'windows').slice(0, 6),
      android: todos.filter((j) => j.plataforma === 'android').slice(0, 6),
      categorias: productService.conteoCategorias(),
      total: todos.length,
      online: onlineGameService.getAll().slice(0, 12),
      totalOnline: onlineGameService.getAll().length,
    });
  },

  detail: (req, res) => {
    const juego = productService.getOne(req.params.id);
    if (!juego) return res.status(404).render('pages/404');
    res.render('products/detail', {
      titulo: juego.nombre,
      descripcionMeta: juego.descripcion.slice(0, 155),
      juego,
      relacionados: productService.relacionados(juego),
    });
  },

  // Búsqueda y listados por categoría / plataforma
  list: (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 80) : '';
    const categoria = typeof req.query.categoria === 'string' ? req.query.categoria : '';
    const plataforma = productService.PLATAFORMAS[req.params.plataforma] ? req.params.plataforma : '';
    const juegos = productService.buscar({ q, categoria, plataforma });

    let titulo = 'Todos los juegos';
    if (q) titulo = `Resultados para “${q}”`;
    else if (categoria) titulo = categoria;
    else if (plataforma) titulo = `Juegos para ${productService.PLATAFORMAS[plataforma]}`;

    res.render('products/list', {
      titulo, juegos, categoria, plataforma,
      categorias: productService.conteoCategorias(),
    });
  },
};

module.exports = productController;
