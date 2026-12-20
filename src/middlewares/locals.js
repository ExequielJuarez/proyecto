// Datos disponibles en todas las vistas
const productService = require('../data/productService');
const onlineGameService = require('../data/onlineGameService');
const ads = require('../config/ads');
const sitio = require('../config/sitio');
const fs = require('fs');
const path = require('path');

// Agrega ?v=<fecha de modificación> a los archivos de /public para que el navegador
// baje la versión nueva cuando cambian (y use la guardada mientras no cambien)
const PUBLIC = path.join(__dirname, '..', '..', 'public');
const version = (archivo) => {
  try { return archivo + '?v=' + Math.floor(fs.statSync(path.join(PUBLIC, archivo)).mtimeMs).toString(36); }
  catch { return archivo; }
};

module.exports = (req, res, next) => {
  res.locals.asset = version;
  // SEO: cada página puede pisar estos valores al hacer res.render(...)
  res.locals.titulo = null;
  res.locals.tituloSeo = null;
  res.locals.descripcionMeta = null;
  res.locals.noindex = false;
  res.locals.jsonLd = null;
  res.locals.ogImage = null;
  res.locals.canonical = sitio.url + (req.path === '/' ? '/' : req.path.replace(/\/+$/, ''));

  res.locals.sitio = sitio;
  res.locals.usuario = req.session.usuario || null;
  res.locals.esAdmin = !!(req.session.usuario && req.session.usuario.rol === 'admin');
  res.locals.rutaActual = req.path;
  res.locals.urlActual = req.originalUrl;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.categoriasMenu = productService.CATEGORIAS;
  res.locals.PLATAFORMAS = productService.PLATAFORMAS;
  res.locals.menuOnline = onlineGameService.menu();
  res.locals.coleccionesMenu = onlineGameService.colecciones();
  res.locals.ads = ads;
  res.locals.q = typeof req.query.q === 'string' ? req.query.q : '';
  next();
};
